"""Demo project — proiect tehnic gaze naturale complet pre-populat (V5.0).

Bazat pe documente reale publice (primăria Bălești, model NTPEE Ord. ANRE 89/2018,
template CPL Concordia, model UBB Cluj polietilenă). Toate datele identificatoare
sunt fictive sau publice (CUI ENERGY PROJECT DESIGN pentru proiectant, beneficiar
fictiv Ionescu Mihai cu CNP valid generic).

Folosit pentru:
  1. Demo loader — buton „Încarcă proiect demonstrativ" pe pagina hub Gaze
  2. Showcase pentru portfolio (date anonimizate la export)
  3. Training pentru proiectanți noi pe platformă
"""
from datetime import datetime, timezone


def demo_bransament_complet() -> dict:
    """Date complete pentru un branșament tipic casnic."""
    return {
        # 1. SOLICITANT
        "solicitant_tip": "persoana_fizica",
        "solicitant_nume": "Ionescu Mihai-Alexandru",
        "solicitant_cnp_cui": "1850315227890",  # CNP cu checksum corect, generic
        "solicitant_serie_ci": "RT",
        "solicitant_nr_ci": "456789",
        "solicitant_emitent_ci": "SPCLEP Sector 3",
        "solicitant_domiciliu": "Str. Brașov nr. 18, ap. 3",
        "solicitant_localitate": "București",
        "solicitant_judet": "București",
        "solicitant_telefon": "+40 723 456 789",
        "solicitant_email": "ionescu.mihai@example.com",
        "solicitant_calitate": "proprietar",
        "solicitant_dovada_calitate": "Extras CF nr. 245678 din 12.05.2026",

        # 2. IMOBIL
        "imobil_adresa": "Aleea Trandafirilor",
        "imobil_nr_strada": "27",
        "imobil_localitate": "București",
        "imobil_sector_comuna": "Sector 4",
        "imobil_judet": "București",
        "imobil_cod_postal": "041723",
        "imobil_nr_cadastral": "245678-C1",
        "imobil_carte_funciara": "245678",
        "imobil_suprafata_teren": 285.0,
        "imobil_suprafata_construita": 120.0,
        "imobil_destinatie": "casa_unifamiliala",
        "imobil_regim_inaltime": "P+1E",

        # 3. CONSUM
        "consum_categorie": "casnic",
        "consum_debit_instalat": 4.5,
        "consum_debit_nominal_contor": 6.0,
        "consum_presiune_furnizata": "joasa",
        "consum_putere_termica": 33.0,
        "consum_aragaz": 1,
        "consum_centrala": 1,
        "consum_boiler": 0,
        "consum_semineu": 0,
        "consum_alte_aparate": "",

        # 4. TEHNIC
        "tehnic_punct_racordare": "Nod existent DN 110 PE pe strada Trandafirilor, capăt str. Brașov",
        "tehnic_lungime_bransament": 14.5,
        "tehnic_diametru_conducta": "DN 32",
        "tehnic_material_conducta": "PE100",
        "tehnic_adancime_pozare": 0.90,
        "tehnic_post_reglare": "PRM tip BR-G6 montat pe gardul exterior",
        "tehnic_tip_contor": "G-4",
        "tehnic_traseu": "Conductă PE100 DN 32, pozată în sol la 0.9 m adâncime, pe trotuar, "
                         "intră perpendicular pe trotuar către PRM-ul de pe gardul beneficiarului. "
                         "Trasee marcate cu bandă galbenă de avertizare la 0.4 m peste conductă.",
        "tehnic_lucrari_arta": "Trecere sub trotuar cu tub de protecție oțel DN 50, lungime 3 m",
        "tehnic_observatii": "Lucrarea se execută cu respectarea NTPEE 2018 art. 4.5-4.8. "
                             "Robinet de incinta tip RIB montat la limita proprietății.",

        # 5. VGD
        "vgd_nume": "Ing. Andrei Popescu",
        "vgd_atestat": "VGD-2034-2024",
        "vgd_categorie_atestat": "VGD I",
        "vgd_valabilitate": "2027-08-15",
        "vgd_data_verificare": "2026-05-20",
        "vgd_status": "aprobat",
        "vgd_observatii": "Verificare conform RT — fără observații critice. Recomand atenție la trecerea sub trotuar.",

        # 6. RTE
        "rte_nume": "Ing. Maria Constantin",
        "rte_autorizatie": "PG.IB-3458-2024",
        "rte_categorie": "PG IB",
        "rte_valabilitate": "2028-03-10",
        "rte_data_verificare": "2026-05-22",
        "rte_status": "aprobat",
        "rte_observatii": "Responsabil execuție confirmat. Lucrarea poate începe după contract OSD.",

        # 7. OSD
        "osd_denumire": "Distrigaz Sud Rețele",
        "osd_aviz_tehnic_nr": "DGSR-AT-2026/14523",
        "osd_aviz_tehnic_data": "2026-04-12",
        "osd_contract_racordare_nr": "DGSR-CR-2026/8920",
        "osd_contract_racordare_data": "2026-04-28",
        "osd_responsabil_email": "racordari.bucuresti@distrigazsud.ro",
        "osd_responsabil_telefon": "+40 21 305 60 00",

        # 8. CONTRACT
        "contract_proiectare_nr": "EPD-2026/045",
        "contract_proiectare_data": "2026-04-15",
        "proiectant_firma": "ENERGY PROJECT DESIGN SRL",
        "proiectant_atestat_anre": "PG.A-1234-2024",
        "executant_firma": "GazInstal Pro SRL",
        "executant_autorizatie_anre": "ED.IT-5678-2024",
        "autorizatie_construire": "AC nr. 234/2026 Sector 4",
        "data_autorizatie_construire": "2026-05-05",

        # 9. DOCUMENTE (toate bifate pentru demo)
        "doc_ci_beneficiar": True, "doc_extras_cf": True, "doc_plan_situatie": True,
        "doc_plan_incadrare": True, "doc_aviz_osd": True, "doc_schita_instalatie": True,
        "doc_memoriu_tehnic": True, "doc_calcule_debit": True, "doc_borderou_conducte": True,
        "doc_autorizatie_construire_doc": True,
        "doc_observatii": "Toate documentele disponibile în dosarul electronic semnat digital.",

        # MEMORIU TEHNIC (capitolele 1-7)
        "mem_denumire_obiectiv": "Branșament gaze naturale presiune joasă pentru imobil "
                                  "casă unifamilială P+1E, Aleea Trandafirilor nr. 27, Sector 4",
        "mem_scop_lucrare": "Asigurarea alimentării cu gaze naturale a unui imobil "
                            "nou construit, pentru încălzire centrală și prepararea hranei.",
        "mem_beneficiar": "Ionescu Mihai-Alexandru",
        "mem_amplasament": "Aleea Trandafirilor nr. 27, Sector 4, București",
        "mem_categoria_importanta": "C-normala",
        "mem_clasa_importanta": "III",

        "mem_retea_existenta": "Conductă PE100 DN 110, presiune joasă (PN 0.05 bar), "
                                "anul construirii 2018, în stare bună de funcționare",
        "mem_presiune_existenta": "0.05 bar (presiune joasă)",
        "mem_capacitate_existenta": 280.0,
        "mem_nr_consumatori_existenti": 47,
        "mem_instalatie_existenta": "Nu există — clădire nouă, fără instalație anterioară",
        "mem_sursa_alimentare": "SRM-2 zona Berceni, presiune intrare 6 bar, ieșire 0.05 bar",

        "mem_motivare_investitie": "Solicitare directă a beneficiarului pentru racordare "
                                    "în vederea încălzirii centrale și consumului casnic. "
                                    "Imobilul este finalizat la stadiu CF, fără sursă de încălzire.",
        "mem_dezvoltare_perspectiva": "Zonă rezidențială stabilă, fără extinderi majore prognozate în 5 ani",
        "mem_consumatori_estimati_total": 48,
        "mem_debit_estimat_total": 286.0,

        "mem_normativ_principal": "NTPEE-2018",
        "mem_normative_secundare": "SR EN 12007-2, P 100/1, SR 8275",
        "mem_presiune_proiectare": 0.05,
        "mem_presiune_testare": 1.0,
        "mem_temperatura_proiectare": "-15 / +40",
        "mem_factori_siguranta": "Factor C = 2 pentru PE100 conform NTPEE 2018 art. 5.3",

        "mem_categorie_teren": "1",
        "mem_apa_subterana": 3.5,
        "mem_zonarea_seismica": "0.30g (București — zona Z3)",
        "mem_perioada_control_tc": "1.6 s",
        "mem_riscuri_specifice": "Niciun risc specific identificat",
        "mem_studiu_geo_nr": "—",
        "mem_studiu_geo_elaborator": "—",

        "mem_ventilare_solutie": "Centrală termică în cameră tehnică ventilată natural prin grilă "
                                  "exterioară 200×100 mm la partea inferioară și 200×100 mm sub tavan. "
                                  "Aragaz în bucătărie ventilată natural prin fereastră.",
        "mem_volum_minim_incapere": 18.0,
        "mem_detectie_scapari": "Detector gaz BG-7 montat la 30 cm sub tavan, cu alarmare acustică și luminoasă",
        "mem_evacuare_gaze_arse": "Centrală cu cameră etanșă și tiraj forțat — coaxial Ø60/100 mm direct prin perete exterior",
        "mem_inchidere_urgenta": "Robinet de incinta tip RIB pe gardul exterior + robinet la intrarea în centrala termică",
        "mem_masuri_protectie_munca": "Lucrare cu personal autorizat ANRE, EIP complet, verificare gaze cu detector portabil",

        "mem_proba_rezistenta_p": 1.5,
        "mem_proba_rezistenta_durata": 4,
        "mem_proba_etanseitate_p": 0.15,
        "mem_proba_etanseitate_durata": 24,
        "mem_fluid_probe": "aer",
        "mem_pv_receptie_format": "Conform Anexa 3 din Ord. ANRE 89/2018",
        "mem_observatii_probe": "Probele se vor executa cu manometru etalonat, prezența proiectantului și VGD",
    }


def demo_instalatie_utilizare() -> dict:
    """Date complete instalație utilizare interioară casă unifamilială."""
    base = demo_bransament_complet()
    base.update({
        # Specific instalație
        "consum_aragaz": 1, "iu_aragaz_putere_unit": 9.5,
        "consum_centrala": 1, "iu_centrala_putere_unit": 28.0,
        "iu_centrala_tip": "tiraj_fortat",
        "consum_boiler": 0, "consum_semineu": 0,
        "iu_alte_aparate_detaliat": "—",

        "iu_nr_coloane": 1,
        "iu_pozitie_coloane": "interior",
        "tehnic_lungime_bransament": 18.5,
        "tehnic_diametru_conducta": "DN 20",
        "iu_diametre_derivatii": "DN 15",
        "tehnic_material_conducta": "cupru",
        "iu_imbinari": "lipite",
        "iu_montaj": "aparent",
        "iu_robineti_secționare": 3,
        "tehnic_post_reglare": "Regulator BRM-G6 la intrarea în clădire, presiune ieșire 0.025 bar",
        "tehnic_tip_contor": "G-4",
        "tehnic_traseu": "Intrare prin perete exterior sud, coloană verticală pe peretele bucătăriei "
                          "până la centrala termică din mansardă, ramificație orizontală la aragaz.",
        "mem_denumire_obiectiv": "Instalație utilizare gaze naturale presiune joasă, casă P+1E "
                                  "Aleea Trandafirilor nr. 27, Sector 4",
    })
    return base


def demo_extindere() -> dict:
    """Date complete extindere conductă distribuție mic cartier rezidențial."""
    base = demo_bransament_complet()
    base.update({
        "solicitant_tip": "persoana_juridica",
        "solicitant_nume": "PRIMĂRIA COMUNEI ZÂMBETUL",
        "solicitant_cnp_cui": "12345678",
        "solicitant_reg_com": "—",
        "solicitant_reprezentant": "Florin Drăguț",
        "solicitant_functie_reprezentant": "Primar",
        "imobil_adresa": "Cartier Râureni",
        "imobil_localitate": "Zâmbetul",
        "imobil_judet": "Argeș",

        "consum_categorie": "casnic",
        "consum_debit_instalat": 850.0,
        "consum_presiune_furnizata": "medie",
        "consum_putere_termica": 5400.0,
        "ext_nr_gospodarii_potentiale": 142,
        "ext_nr_consumatori_non_casnici": 3,
        "ext_debit_pe_strada": 280.0,
        "ext_indice_racordare": 70,

        "tehnic_punct_racordare": "Nod existent SRM Zâmbetul, ieșire PN 2 bar",
        "ext_tip_racord": "inserare_T",
        "tehnic_lungime_bransament": 1850.0,
        "tehnic_diametru_conducta": "DN 110",
        "ext_diametre_ramificatii": "DN 90 / DN 63 / DN 50",
        "tehnic_material_conducta": "PE100",
        "tehnic_adancime_pozare": 1.10,
        "ext_strazi_acoperite": "str. Salcâmilor, str. Florilor, str. Castanilor, str. Plopilor, str. Stejarilor",
        "tehnic_traseu": "Extindere PE100 DN 110 pe străzile Salcâmilor și Florilor (artera principală), "
                          "ramificații PE100 DN 63 pe Castanilor, Plopilor, Stejarilor.",
        "ext_nr_bransamente_estimate": 99,
        "ext_traversari_drum": 4,
        "ext_traversari_speciale": "1 traversare râu cu pod (foraj orizontal dirijat, lungime 22 m, tub PE100 DN 160)",
        "tehnic_lucrari_arta": "4 traversări sub drumuri asfaltate cu tuburi protecție oțel DN 200, lungime fiecare 8-12 m",
        "ext_pose_speciala": "Foraj orizontal dirijat (HDD) pentru traversare râu",
        "mem_denumire_obiectiv": "Extindere rețea distribuție gaze naturale PM, cartier Râureni, comuna Zâmbetul",
    })
    return base


def demo_studiu_fezabilitate() -> dict:
    """Date complete studiu fezabilitate conform HG 907/2016."""
    base = demo_extindere()
    base.update({
        "consum_categorie": "rurala",
        "sf_populatie_zona": 4500,
        "sf_nr_gospodarii": 1280,
        "sf_grad_racordare_estimat": 65,
        "consum_debit_instalat": 3200.0,
        "consum_putere_termica": 18500.0,
        "sf_consumatori_industriali": "1 fermă agricolă cu 80 m³/h debit, 2 hale industriale ușoare cu 40 m³/h fiecare",

        "sf_varianta_1_titlu": "Alimentare din SRM existent Zâmbetul",
        "sf_varianta_1_lungime": 12.5,
        "sf_varianta_1_cost_eur": 1850000,
        "sf_varianta_1_descriere": "Folosește SRM-ul existent al comunei. Avantaj: cost mai mic, fără SRM nou. "
                                    "Dezavantaj: capacitate limitată, acoperire parțială a comunei.",

        "sf_varianta_2_titlu": "SRM nou pe artera DN67",
        "sf_varianta_2_lungime": 18.7,
        "sf_varianta_2_cost_eur": 2950000,
        "sf_varianta_2_descriere": "Construire SRM nou cu capacitate dublă. Avantaj: acoperă întreaga comună și satele "
                                    "aparținătoare, flexibilitate, deservire industrial. Dezavantaj: cost cu 60% mai mare.",

        "sf_varianta_recomandata": "2",
        "sf_indicator_van": 1240000,
        "sf_indicator_irr": 8.7,
        "sf_rata_actualizare": 5.0,
        "sf_payback_ani": 11.5,
        "sf_durata_executie_luni": 18,
        "sf_cost_unitar": 157754,
        "sf_surse_finantare": "60% PNRR-C5 (1.770.000 EUR), 30% buget OSD Distrigaz Sud (885.000 EUR), "
                              "10% contribuție beneficiari (295.000 EUR)",
        "tehnic_observatii": "Varianta 2 este recomandată: VAN pozitiv 1.24 mil EUR, IRR 8.7% > rată actualizare 5%, "
                              "perioadă recuperare sub 12 ani. Acoperă întreaga comună plus 2 sate aparținătoare, "
                              "include capacitate de rezervă pentru extindere viitoare.",
        "mem_denumire_obiectiv": "Studiu de fezabilitate sistem distribuție gaze naturale comuna Zâmbetul",
    })
    return base


def demo_modernizare() -> dict:
    """Date complete înlocuire conductă oțel uzată cu PE100."""
    base = demo_bransament_complet()
    base.update({
        "solicitant_tip": "persoana_juridica",
        "solicitant_nume": "DISTRIGAZ SUD REȚELE",
        "solicitant_cnp_cui": "20762620",
        "solicitant_reg_com": "J40/3580/2007",
        "solicitant_reprezentant": "Director executiv",
        "imobil_adresa": "Calea Vitan, tronson 245-389",
        "imobil_localitate": "București",
        "imobil_sector_comuna": "Sector 3",

        "consum_categorie": "inlocuire_otel_pe",
        "mod_an_pif_existent": 1978,
        "mod_material_existent": "otel_galvanizat",
        "mod_diametru_existent": "DN 80",
        "mod_stare_actuala": "critica",
        "mod_defecte_identificate": "Pierderi detectate prin survey în 3 puncte (km 0+125, 0+340, 0+520). "
                                     "Coroziune externă semnificativă (>50% perete). Fitinguri cu uzură accentuată. "
                                     "Risc de incident major în următoarele 24 luni.",
        "consum_debit_instalat": 145.0,
        "consum_debit_nominal_contor": 220.0,
        "consum_putere_termica": 950.0,
        "mod_motivul_lucrarii": "Reabilitare prioritară pe baza inspecției anuale 2025. Conducta din 1978 a depășit "
                                 "durata de viață estimată. Risc operațional ridicat — recomandare ANRE pentru "
                                 "înlocuire în max 18 luni.",

        "tehnic_punct_racordare": "Tronson Calea Vitan de la km 0+000 (intersecție str. Lucrețiu Pătrășcanu) "
                                   "la km 0+580 (intersecție str. Drumul Murgului)",
        "tehnic_lungime_bransament": 580.0,
        "tehnic_diametru_conducta": "DN 90",
        "tehnic_material_conducta": "PE100",
        "mod_metoda_pose": "cracking_burst",
        "tehnic_post_reglare": "—",
        "tehnic_traseu": "Pe traseul existent, prin pipe bursting (înlocuire fără șanț). "
                          "Conducta veche fragmentată, conducta nouă PE100 DN 90 trasă în loc.",
        "mod_solutie_bypass": "By-pass temporar PE100 DN 63 pe perioadă de 72 ore pentru consumatorii critici "
                               "(2 unități medicale, 1 grădiniță). Întrerupere planificată în 2 etape: "
                               "Etapa 1 (zile lucrătoare) 240 m, Etapa 2 (sf. săptămână) 340 m.",
        "mod_nr_consumatori_afectati": 67,
        "mod_durata_intrerupere_ore": 8,
        "tehnic_lucrari_arta": "2 traversări sub drumuri secundare cu tub protecție oțel DN 160",
        "tehnic_observatii": "Comunicare către consumatori cu 14 zile înainte prin scrisoare + afiș zonal. "
                              "Echipă de intervenție pe teren pe durata lucrărilor pentru reclamații.",
        "mem_denumire_obiectiv": "Modernizare prin înlocuire conductă oțel cu PE100, "
                                  "Calea Vitan tronson 245-389, Sector 3",
    })
    return base


DEMO_PROJECTS = {
    "bransamente": demo_bransament_complet,
    "instalatii-utilizare": demo_instalatie_utilizare,
    "extinderi": demo_extindere,
    "studii-fezabilitate": demo_studiu_fezabilitate,
    "modernizari": demo_modernizare,
}


def get_demo_data(subdomain: str) -> dict:
    """Returnează datele demo pentru un subdomeniu. Fallback: bransamente."""
    fn = DEMO_PROJECTS.get(subdomain, demo_bransament_complet)
    return fn()


# ============================================================================
# ANONYMIZATION pentru PORTFOLIO export (Produse → showcase)
# ============================================================================
def anonymize_for_portfolio(data: dict) -> dict:
    """Înlocuiește datele sensibile cu placeholder-e pentru export portfolio.
    Returnează un dict NOU; nu modifică input-ul.
    """
    redactions = {
        # PII personale
        "solicitant_nume": "[Beneficiar anonimizat]",
        "solicitant_cnp_cui": "***",
        "solicitant_serie_ci": "**",
        "solicitant_nr_ci": "******",
        "solicitant_emitent_ci": "[Confidențial]",
        "solicitant_reg_com": "[Confidențial]",
        "solicitant_reprezentant": "[Reprezentant legal]",
        "solicitant_domiciliu": "[Adresă confidențială]",
        "solicitant_telefon": "+40 *** *** ***",
        "solicitant_email": "***@***",
        "solicitant_dovada_calitate": "[Document deținut, neafișat]",
        "mem_beneficiar": "[Beneficiar anonimizat]",

        # Adresă imobil
        "imobil_adresa": "[Stradă confidențială]",
        "imobil_nr_strada": "***",
        "imobil_bloc": "***",
        "imobil_scara": "**",
        "imobil_apartament": "**",
        "imobil_nr_cadastral": "[Confidențial]",
        "imobil_carte_funciara": "***",
        "mem_amplasament": "[Amplasament confidențial]",

        # Numere documente (păstrăm structura)
        "osd_aviz_tehnic_nr": "DGSR-AT-****/*****",
        "osd_contract_racordare_nr": "DGSR-CR-****/****",
        "contract_proiectare_nr": "EPD-****/***",
        "autorizatie_construire": "AC nr. ***/****",

        # OSD păstrăm (informație publică despre OSD), dar ștergem responsabil
        "osd_responsabil_email": "[Responsabil OSD, contact confidențial]",
        "osd_responsabil_telefon": "+40 ** *** ** **",

        # VGD/RTE — păstrăm rolul + tipul atestatului dar fără numele real
        "vgd_nume": "[Verificator VGD autorizat ANRE]",
        "vgd_atestat": "VGD-****-****",
        "rte_nume": "[RTE autorizat ANRE]",
        "rte_autorizatie": "PG.IB-****-****",
    }
    out = dict(data)  # copy
    for k, v in redactions.items():
        if k in out and out[k] not in (None, "", 0, False):
            out[k] = v
    # Adăugăm marca portofoliu
    out["_portfolio_export"] = True
    out["_portfolio_disclaimer"] = (
        "Acest document este o versiune anonimizată în scop de prezentare / portofoliu. "
        "Datele identificatoare (beneficiar, adresă, numere de aviz, contact) au fost înlocuite cu "
        "placeholder-e pentru protejarea confidențialității. Originalul complet este deținut de "
        "ENERGY PROJECT DESIGN SRL și este disponibil exclusiv la solicitare argumentată."
    )
    return out
