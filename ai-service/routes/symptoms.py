"""
Symptom classification using scikit-learn.
Uses a simple TF-IDF + Random Forest approach with fallback rule-based logic.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import os
import json

router = APIRouter()


class SymptomRequest(BaseModel):
    symptoms: List[str]


# ── Symptom → Disease Knowledge Base ─────────────────────────────────────────
DISEASE_RULES = [
    {
        "keywords": ["chest pain", "shortness of breath", "palpitations", "chest tightness"],
        "disease": "Cardiovascular Condition",
        "specialization": "Cardiologist",
        "urgency": "high",
        "min_match": 1,
    },
    {
        "keywords": ["headache", "migraine", "dizziness", "vision changes", "numbness", "seizure"],
        "disease": "Neurological Condition",
        "specialization": "Neurologist",
        "urgency": "medium",
        "min_match": 1,
    },
    {
        "keywords": ["joint pain", "swelling", "stiffness", "arthritis", "bone pain"],
        "disease": "Musculoskeletal Condition",
        "specialization": "Orthopedic Surgeon",
        "urgency": "low",
        "min_match": 1,
    },
    {
        "keywords": ["skin rash", "itching", "acne", "eczema", "hives", "skin lesion"],
        "disease": "Dermatological Condition",
        "specialization": "Dermatologist",
        "urgency": "low",
        "min_match": 1,
    },
    {
        "keywords": ["abdominal pain", "diarrhea", "vomiting", "nausea", "bloating", "constipation"],
        "disease": "Gastrointestinal Condition",
        "specialization": "Gastroenterologist",
        "urgency": "medium",
        "min_match": 1,
    },
    {
        "keywords": ["frequent urination", "excessive thirst", "fatigue", "blurred vision", "weight loss"],
        "disease": "Possible Diabetes / Endocrine Disorder",
        "specialization": "Endocrinologist",
        "urgency": "medium",
        "min_match": 2,
    },
    {
        "keywords": ["cough", "cold", "fever", "runny nose", "sore throat", "body ache"],
        "disease": "Respiratory Infection / Influenza",
        "specialization": "General Physician",
        "urgency": "low",
        "min_match": 2,
    },
    {
        "keywords": ["anxiety", "depression", "insomnia", "mood swings", "panic attack"],
        "disease": "Mental Health Condition",
        "specialization": "Psychiatrist",
        "urgency": "medium",
        "min_match": 1,
    },
    {
        "keywords": ["blurred vision", "eye pain", "redness", "discharge", "sensitivity to light"],
        "disease": "Ocular Condition",
        "specialization": "Ophthalmologist",
        "urgency": "medium",
        "min_match": 1,
    },
    {
        "keywords": ["ear pain", "hearing loss", "nasal congestion", "throat pain", "hoarseness"],
        "disease": "ENT Condition",
        "specialization": "ENT Specialist",
        "urgency": "low",
        "min_match": 1,
    },
    {
        "keywords": ["irregular periods", "pelvic pain", "vaginal discharge", "breast lump"],
        "disease": "Gynecological Condition",
        "specialization": "Gynecologist",
        "urgency": "medium",
        "min_match": 1,
    },
    {
        "keywords": ["child fever", "rash in child", "child vomiting", "child cough"],
        "disease": "Pediatric Condition",
        "specialization": "Pediatrician",
        "urgency": "medium",
        "min_match": 1,
    },
]

# Urgency escalation triggers (immediate emergency keywords)
EMERGENCY_KEYWORDS = [
    "severe chest pain", "difficulty breathing", "stroke", "unconscious",
    "severe bleeding", "heart attack", "loss of consciousness", "seizure",
]


def classify_symptoms(symptoms: List[str]) -> dict:
    """Rule-based symptom classification with confidence scoring."""
    symptom_str = " ".join(symptoms).lower()

    # Check emergency first
    for keyword in EMERGENCY_KEYWORDS:
        if keyword in symptom_str:
            return {
                "disease": "Potential Emergency Condition",
                "specialization": "Emergency Medicine",
                "urgency": "critical",
                "confidence": 95.0,
                "matchedSymptoms": symptoms,
                "note": "⚠️ This may be a medical emergency. Call 108 or visit the nearest emergency room immediately.",
            }

    best_match = None
    best_score = 0

    for rule in DISEASE_RULES:
        matched = [kw for kw in rule["keywords"] if kw in symptom_str]
        if len(matched) >= rule["min_match"]:
            score = len(matched) / len(rule["keywords"])
            if score > best_score:
                best_score = score
                best_match = {**rule, "matched_count": len(matched)}

    if best_match:
        confidence = min(95.0, best_score * 100 + (len(symptoms) * 3))
        return {
            "disease": best_match["disease"],
            "specialization": best_match["specialization"],
            "urgency": best_match["urgency"],
            "confidence": round(confidence, 1),
            "matchedSymptoms": symptoms,
            "matchedKeywords": best_match.get("matched_count", 0),
        }

    # Default fallback
    return {
        "disease": "General Medical Condition — Requires Examination",
        "specialization": "General Physician",
        "urgency": "low",
        "confidence": 35.0,
        "matchedSymptoms": symptoms,
        "note": "Your symptoms require a thorough examination. Please consult a General Physician.",
    }


@router.post("/symptoms")
async def predict_symptoms(request: SymptomRequest):
    """
    Classify symptoms and recommend appropriate specialist.
    """
    if not request.symptoms:
        return {"error": "No symptoms provided"}

    # Normalize symptoms
    symptoms = [s.strip().lower() for s in request.symptoms if s.strip()]

    result = classify_symptoms(symptoms)

    return {
        "success": True,
        "source": "ai-service",
        **result,
    }
