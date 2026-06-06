"""V5.2 — Setări implicite proiectant + Plan PRO operations.

Permite operare „20-50 proiecte/zi" prin memorarea destinatarilor standard,
ștampilei olograf și template-urilor de email per utilizator. Folosite la
trimiterea documentației per fază sau bulk.
"""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


class UserDefaultsIn(BaseModel):
    """Setări implicite — stocate în `db.user_defaults` collection."""
    model_config = ConfigDict(extra="allow")
    # Identitate proiectant
    default_proiectant_firma: Optional[str] = ""
    default_atestat_anre: Optional[str] = ""
    default_signature_b64: Optional[str] = ""  # ștampilă olograf (PNG/JPG base64)
    # Recipienți standard per categorie (liste email-uri, fără limită)
    default_recipients_primaria: Optional[List[str]] = Field(default_factory=list)
    default_recipients_osd: Optional[List[str]] = Field(default_factory=list)
    default_recipients_verificator: Optional[List[str]] = Field(default_factory=list)
    default_recipients_isc: Optional[List[str]] = Field(default_factory=list)
    default_recipients_intern: Optional[List[str]] = Field(default_factory=list)
    default_recipients_executant: Optional[List[str]] = Field(default_factory=list)
    default_recipients_beneficiar: Optional[List[str]] = Field(default_factory=list)
    # Template email
    default_email_subject: Optional[str] = "Documentație proiect Energy Project Design"
    default_email_body: Optional[str] = (
        "Bună ziua,\n\n"
        "Vă transmitem documentația pentru proiectul tehnic atașat.\n"
        "Vă rugăm confirmați primirea și ne semnalați eventuale observații.\n\n"
        "Cu stimă,\n"
        "Energy Project Design"
    )
    # Mapare automată fază → categorii recipienți preferate
    phase_recipient_mapping: Optional[Dict[str, List[str]]] = Field(default_factory=dict)
    # Flags premium (gating)
    enable_auto_sign: Optional[bool] = False
    enable_bulk_send: Optional[bool] = False
    # Numerotare automată proiecte
    project_no_prefix: Optional[str] = "EPD"
    project_no_year: Optional[int] = None  # auto-detected la creare proiect


# Default mapping fază → categorii recipienți relevanți
DEFAULT_PHASE_RECIPIENTS = {
    "cu":                ["primaria"],
    "avize":             ["primaria", "osd"],
    "proiect":           ["verificator", "intern"],
    "dtac_pth_ac":       ["primaria", "isc"],
    "predare_amplasament": ["executant", "isc", "intern"],
    "santier":           ["executant", "intern"],
    "receptie_pif":      ["primaria", "osd", "beneficiar", "isc", "intern"],
}
