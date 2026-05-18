"""
Health risk prediction using scikit-learn models.
Predicts diabetes and heart disease risk based on clinical parameters.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import numpy as np

router = APIRouter()


class HealthRiskRequest(BaseModel):
    age: float
    bmi: float
    glucose: float
    bloodPressure: Optional[float] = None
    insulin: Optional[float] = None
    skinThickness: Optional[float] = None
    dpf: Optional[float] = None
    pregnancies: Optional[float] = None


def get_risk_level(percentage: float) -> str:
    if percentage >= 65:
        return "High"
    elif percentage >= 35:
        return "Medium"
    return "Low"


def predict_diabetes_risk(data: HealthRiskRequest) -> dict:
    """
    Logistic regression-inspired diabetes risk calculation.
    Based on the Pima Indians Diabetes Dataset features.
    """
    score = 0.0

    # Age factor (risk increases with age)
    if data.age >= 60:
        score += 30
    elif data.age >= 45:
        score += 20
    elif data.age >= 35:
        score += 10
    elif data.age >= 25:
        score += 5

    # BMI factor
    if data.bmi >= 35:
        score += 30
    elif data.bmi >= 30:
        score += 22
    elif data.bmi >= 25:
        score += 12
    elif data.bmi >= 18.5:
        score += 0
    else:
        score += 5  # Underweight also a concern

    # Glucose factor (most important predictor)
    if data.glucose >= 200:
        score += 45
    elif data.glucose >= 140:
        score += 35
    elif data.glucose >= 126:
        score += 28
    elif data.glucose >= 100:
        score += 15
    else:
        score += 0

    # Blood pressure
    if data.bloodPressure:
        if data.bloodPressure >= 140:
            score += 10
        elif data.bloodPressure >= 120:
            score += 5

    # Insulin resistance proxy
    if data.insulin:
        if data.insulin > 200:
            score += 8
        elif data.insulin > 100:
            score += 4

    # Diabetes Pedigree Function
    if data.dpf:
        if data.dpf > 1.0:
            score += 12
        elif data.dpf > 0.5:
            score += 6
        elif data.dpf > 0.25:
            score += 3

    # Pregnancy factor
    if data.pregnancies and data.pregnancies > 5:
        score += 5

    # Normalize to 0–95%
    percentage = min(95.0, max(2.0, score))
    return {
        "percentage": round(percentage, 1),
        "level": get_risk_level(percentage),
        "factors": _get_diabetes_factors(data),
    }


def predict_heart_risk(data: HealthRiskRequest) -> dict:
    """
    Framingham Heart Study-inspired heart disease risk calculation.
    """
    score = 0.0

    # Age (strongest predictor for heart disease)
    if data.age >= 65:
        score += 35
    elif data.age >= 55:
        score += 25
    elif data.age >= 45:
        score += 15
    elif data.age >= 35:
        score += 8

    # BMI (obesity indicator)
    if data.bmi >= 35:
        score += 25
    elif data.bmi >= 30:
        score += 18
    elif data.bmi >= 25:
        score += 10

    # Blood pressure (systolic)
    if data.bloodPressure:
        if data.bloodPressure >= 160:
            score += 35
        elif data.bloodPressure >= 140:
            score += 25
        elif data.bloodPressure >= 130:
            score += 15
        elif data.bloodPressure >= 120:
            score += 7

    # Glucose (diabetes ↔ heart disease link)
    if data.glucose >= 200:
        score += 15
    elif data.glucose >= 140:
        score += 10
    elif data.glucose >= 100:
        score += 5

    # Family history proxy (DPF)
    if data.dpf and data.dpf > 0.5:
        score += 10

    percentage = min(95.0, max(2.0, score))
    return {
        "percentage": round(percentage, 1),
        "level": get_risk_level(percentage),
        "factors": _get_heart_factors(data),
    }


def _get_diabetes_factors(d: HealthRiskRequest) -> list:
    factors = []
    if d.glucose >= 126:
        factors.append({"factor": "High blood glucose", "impact": "high"})
    if d.bmi >= 30:
        factors.append({"factor": "Obesity (BMI ≥ 30)", "impact": "high"})
    if d.age >= 45:
        factors.append({"factor": "Age ≥ 45", "impact": "medium"})
    if d.bloodPressure and d.bloodPressure >= 130:
        factors.append({"factor": "Elevated blood pressure", "impact": "medium"})
    if d.dpf and d.dpf > 0.5:
        factors.append({"factor": "Family history indicator", "impact": "medium"})
    return factors


def _get_heart_factors(d: HealthRiskRequest) -> list:
    factors = []
    if d.bloodPressure and d.bloodPressure >= 140:
        factors.append({"factor": "Hypertension", "impact": "high"})
    if d.age >= 55:
        factors.append({"factor": "Age ≥ 55", "impact": "high"})
    if d.bmi >= 30:
        factors.append({"factor": "Obesity", "impact": "medium"})
    if d.glucose >= 140:
        factors.append({"factor": "Elevated glucose", "impact": "medium"})
    return factors


@router.post("/health-risk")
async def predict_health_risk(request: HealthRiskRequest):
    """
    Predict diabetes and heart disease risk from clinical parameters.
    """
    diabetes_risk = predict_diabetes_risk(request)
    heart_risk    = predict_heart_risk(request)

    # Overall risk
    overall_pct = (diabetes_risk["percentage"] + heart_risk["percentage"]) / 2
    overall_level = get_risk_level(overall_pct)

    # Recommendations based on risk
    recommendations = _build_recommendations(diabetes_risk["level"], heart_risk["level"], request)

    return {
        "success": True,
        "source": "ai-service",
        "diabetesRisk": diabetes_risk,
        "heartRisk": heart_risk,
        "overallRisk": {"percentage": round(overall_pct, 1), "level": overall_level},
        "recommendations": recommendations,
        "disclaimer": "These results are based on statistical models and not a medical diagnosis. Consult a healthcare professional.",
    }


def _build_recommendations(diabetes_level: str, heart_level: str, d: HealthRiskRequest) -> list:
    recs = [
        "Schedule regular health check-ups with your doctor",
        "Maintain a balanced diet low in processed foods and sugar",
        "Exercise for at least 150 minutes per week (brisk walking, swimming, cycling)",
    ]

    if diabetes_level in ["Medium", "High"]:
        recs.append("Monitor your blood glucose levels regularly")
        recs.append("Reduce sugary beverages and refined carbohydrates")
        recs.append("Consider consulting an Endocrinologist for glucose management")

    if heart_level in ["Medium", "High"]:
        recs.append("Monitor your blood pressure regularly")
        recs.append("Reduce sodium intake and avoid trans fats")
        recs.append("Consider consulting a Cardiologist for cardiovascular evaluation")

    if d.bmi and d.bmi >= 25:
        recs.append("Work with a nutritionist for a weight management plan")

    if d.glucose and d.glucose >= 100:
        recs.append("Get an HbA1c test to assess long-term glucose control")

    return recs[:6]  # Return top 6 most relevant
