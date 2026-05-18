"""
Healthcare chatbot with intent classification.
Uses pattern matching + templated responses for healthcare FAQs.
Can be extended with a language model for more natural responses.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Dict
import re

router = APIRouter()


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversationHistory: Optional[List[ChatMessage]] = []


# ── Intent patterns ───────────────────────────────────────────────────────────
INTENTS = [
    {
        "name": "greeting",
        "patterns": ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
        "response": "Hello! 👋 I'm your SmartHealth AI assistant. I can help you with:\n• Booking appointments\n• Finding doctors\n• Understanding your prescriptions\n• General health questions\n\nWhat can I help you with today?",
    },
    {
        "name": "book_appointment",
        "patterns": ["book", "appointment", "schedule", "visit", "see a doctor", "consult"],
        "response": "To book an appointment:\n1️⃣ Go to **Find Doctors** in your dashboard\n2️⃣ Search by specialization or doctor name\n3️⃣ Select a doctor and view their availability\n4️⃣ Pick a date and time slot\n5️⃣ Submit your symptoms and confirm\n\nWould you like me to help you find the right specialist?",
    },
    {
        "name": "cancel_appointment",
        "patterns": ["cancel", "reschedule", "change appointment", "postpone"],
        "response": "To cancel an appointment:\n• Go to **My Appointments** in your dashboard\n• Find the appointment you want to cancel\n• Click the **Cancel** button\n\n⚠️ **Important:** Cancellations must be made at least **24 hours** in advance. Late cancellations may not be eligible for refunds.\n\nNeed help finding your appointments?",
    },
    {
        "name": "prescription",
        "patterns": ["prescription", "medicine", "medication", "drug", "tablet", "dosage"],
        "response": "Your prescriptions are available in the **My Prescriptions** section of your dashboard. There you can:\n• View all active prescriptions\n• See medication names, dosages, and instructions\n• Download prescriptions as PDF\n• Check follow-up dates\n\nIf you have questions about a specific medication, please consult your doctor.",
    },
    {
        "name": "medical_records",
        "patterns": ["records", "reports", "lab", "test results", "upload", "documents"],
        "response": "To manage your medical records:\n• Go to **Medical Records** in your dashboard\n• Click **Upload Record** to add new documents\n• View, download, or delete existing records\n\nSupported formats: PDF, JPG, PNG (max 5MB). You can upload lab reports, X-rays, MRIs, ECGs, and more.",
    },
    {
        "name": "find_doctor",
        "patterns": ["find doctor", "specialist", "physician", "cardiologist", "dermatologist", "neurologist", "doctor"],
        "response": "To find the right doctor:\n• Use **Find Doctors** in your dashboard\n• Filter by specialization, rating, or fee\n• Or use our **AI Symptom Checker** to get a specialist recommendation\n\nWhat type of specialist are you looking for?",
    },
    {
        "name": "symptom_checker",
        "patterns": ["symptom", "symptoms", "feel sick", "not feeling well", "diagnosis", "disease"],
        "response": "Our **AI Symptom Checker** can help! 🧠\n\nJust enter your symptoms and our AI will:\n• Identify possible conditions\n• Suggest the right specialist\n• Assess urgency level\n\nYou can find it at: AI Tools → Symptom Checker\n\n⚠️ Remember: This is informational only — always see a doctor for proper diagnosis.",
    },
    {
        "name": "emergency",
        "patterns": ["emergency", "urgent", "critical", "severe", "ambulance", "heart attack", "stroke", "can't breathe"],
        "response": "🆘 **If this is a medical emergency, please:**\n• Call **108** (Emergency Services - India) immediately\n• Or visit your nearest **Emergency Room**\n• Don't wait for an online consultation\n\n**Emergency contacts:**\n• Medical Emergency: 108\n• Police: 100\n• Fire: 101\n• Women Helpline: 1091",
    },
    {
        "name": "notifications",
        "patterns": ["notification", "alert", "reminder", "email", "sms"],
        "response": "You can manage your notifications in **Settings > Notification Preferences**. We send alerts for:\n• Appointment confirmations\n• Appointment reminders (24h & 2h before)\n• Prescription uploads\n• Doctor responses\n\nYou can toggle email and push notification preferences anytime.",
    },
    {
        "name": "account",
        "patterns": ["account", "profile", "password", "login", "register", "sign up"],
        "response": "For account-related help:\n• **Profile**: Update your details in Profile Settings\n• **Password**: Change password under Security Settings\n• **New account**: Click Register on the login page\n• **Role**: Patient, Doctor, or Admin — select at registration\n\nHaving trouble logging in? Try the 'Forgot Password' option.",
    },
    {
        "name": "payment",
        "patterns": ["payment", "fee", "cost", "price", "charge", "refund", "pay"],
        "response": "Consultation fees vary by doctor (typically ₹300–₹1500). Payment details:\n• Fees are shown on each doctor's profile\n• Payment is collected at consultation\n• Online payment options coming soon!\n\nFor refunds on cancelled appointments, contact support at support@smarthealth.com",
    },
    {
        "name": "video_consultation",
        "patterns": ["video", "online consultation", "teleconsult", "virtual", "video call"],
        "response": "We support **Video Consultations**! 🎥\n\nWhen booking, select **Video Call** as the visit type. You'll receive a meeting link before your appointment.\n\n**Tips for a smooth call:**\n• Use a stable internet connection\n• Ensure good lighting\n• Have your medical history ready\n• Join 5 minutes early",
    },
    {
        "name": "thanks",
        "patterns": ["thank", "thanks", "thank you", "helpful", "great", "awesome"],
        "response": "You're welcome! 😊 I'm always here to help. Is there anything else you'd like to know about SmartHealth?",
    },
    {
        "name": "goodbye",
        "patterns": ["bye", "goodbye", "see you", "take care", "exit"],
        "response": "Take care and stay healthy! 🌟 Remember, your health is your greatest wealth. Feel free to come back anytime you need help!",
    },
]

DEFAULT_RESPONSE = (
    "I'm not quite sure I understood that. I can help you with:\n\n"
    "• 📅 **Booking appointments** — Find and book doctors\n"
    "• 💊 **Prescriptions** — View and download your prescriptions\n"
    "• 🧠 **Symptom checking** — AI-powered health analysis\n"
    "• 📄 **Medical records** — Upload and manage records\n"
    "• 🆘 **Emergencies** — Get urgent care information\n\n"
    "Could you rephrase or ask about one of these topics?"
)


def classify_intent(message: str) -> Optional[dict]:
    """Simple keyword-based intent classification."""
    message_lower = message.lower()
    best_intent   = None
    best_count    = 0

    for intent in INTENTS:
        count = sum(1 for p in intent["patterns"] if p in message_lower)
        if count > best_count:
            best_count = count
            best_intent = intent

    return best_intent if best_count > 0 else None


def get_context_aware_response(message: str, history: List[ChatMessage]) -> str:
    """Generate a response considering conversation history."""
    intent = classify_intent(message)

    if intent:
        return intent["response"]

    # Check if this is a follow-up (e.g., answering a question the bot asked)
    if history and len(history) > 0:
        last_bot_msg = next((m for m in reversed(history) if m.role == "assistant"), None)
        if last_bot_msg and "specialist" in last_bot_msg.content.lower():
            # User might be naming a specialty
            specialties = ["cardiolog", "neurolog", "dermatolog", "pediatric",
                          "orthoped", "gynecolog", "psychiatr", "ophthalmolog"]
            if any(s in message.lower() for s in specialties):
                return f"I can help you find a {message.strip()} specialist! Go to **Find Doctors** and filter by that specialization, or use the **AI Symptom Checker** if you're not sure what type you need."

    return DEFAULT_RESPONSE


@router.post("/chat")
async def chat(request: ChatRequest):
    """Healthcare chatbot endpoint."""
    if not request.message.strip():
        return {"success": False, "error": "Empty message"}

    reply = get_context_aware_response(request.message, request.conversationHistory or [])

    return {
        "success": True,
        "source": "ai-service",
        "reply": reply,
        "intent": classify_intent(request.message.lower()) and classify_intent(request.message.lower()).get("name"),
    }
