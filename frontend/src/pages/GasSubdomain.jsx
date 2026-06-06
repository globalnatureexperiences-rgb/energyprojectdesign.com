/**
 * Componentă reutilizabilă pentru ORICE subdomeniu gaze naturale (V4.11+).
 * Citește subdomain-ul din route params și afișează formularul corespunzător.
 *
 * V4.12 — câmpurile specifice per subdomeniu au fost extinse pe baza unui deep-search
 * pe documentații tehnice reale (ANRE, ENGIE, Distrigaz, DELGAZ, primării):
 *   - capitole standard memoriu tehnic (date generale, situație existentă, soluție
 *     proiectată, criterii, PSI/siguranță, probe, anexe)
 *   - structuri din Ordinul ANRE 89/2018 (NTPEE) și HG 907/2016 pentru fezabilitate
 *
 * Include și **autocorector sintactic discret cu toggle** în partea de sus.
 */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { useSpellCheck } from '../hooks/useSpellCheck';
import {
  Save, CheckCircle2, AlertCircle, User as UserIcon, Home, Gauge, Wrench, BadgeCheck,
  ShieldCheck, Building2, FileSignature, ClipboardCheck, ChevronDown, ChevronUp, Sparkles,
} from 'lucide-react';

// ---- Secțiuni COMUNE — aceleași pentru toate subdomeniile gaze --------------
// V4.12: adăugate capitole obligatorii memoriu tehnic conform Ordin ANRE 89/2018
// (NTPEE) + HG 907/2016. Mapează 1:1 pe capitolele dintr-un memoriu tehnic real.
const COMMON_SECTIONS = [
  {
    id: 'solicitant', title: 'Date solicitant / Beneficiar',
    subtitle: 'Identificare persoană fizică sau juridică care solicită lucrarea',
    icon: UserIcon,
    fields: [
      { name: 'solicitant_tip', label: 'Tip solicitant', type: 'select', options: [
        { value: 'persoana_fizica', label: 'Persoană fizică (PF)' },
        { value: 'persoana_juridica', label: 'Persoană juridică (PJ)' },
      ]},
      { name: 'solicitant_nume', label: 'Nume complet / Denumire firmă', col: 2 },
      { name: 'solicitant_cnp_cui', label: 'CNP / CUI', validate: 'cnp_cui',
        hint: 'PF: 13 cifre · PJ: CUI ANAF' },
      { name: 'solicitant_serie_ci', label: 'Serie CI (PF)', condition: { tip: 'persoana_fizica' } },
      { name: 'solicitant_nr_ci', label: 'Număr CI (PF)', condition: { tip: 'persoana_fizica' } },
      { name: 'solicitant_emitent_ci', label: 'Emitent CI (PF)', condition: { tip: 'persoana_fizica' } },
      { name: 'solicitant_reg_com', label: 'Reg. Comerțului (J.../...)', condition: { tip: 'persoana_juridica' } },
      { name: 'solicitant_reprezentant', label: 'Reprezentant legal', condition: { tip: 'persoana_juridica' } },
      { name: 'solicitant_functie_reprezentant', label: 'Funcție reprezentant', condition: { tip: 'persoana_juridica' } },
      { name: 'solicitant_domiciliu', label: 'Domiciliu / Sediu social', col: 2 },
      { name: 'solicitant_localitate', label: 'Localitate' },
      { name: 'solicitant_judet', label: 'Județ' },
      { name: 'solicitant_telefon', label: 'Telefon', placeholder: '+40 ...' },
      { name: 'solicitant_email', label: 'Email', type: 'email' },
      { name: 'solicitant_calitate', label: 'Calitate față de imobil', type: 'select', options: [
        { value: 'proprietar', label: 'Proprietar' },
        { value: 'chirias', label: 'Chiriaș' },
        { value: 'asociatie', label: 'Asociație proprietari' },
        { value: 'altele', label: 'Altă calitate' },
      ]},
      { name: 'solicitant_dovada_calitate', label: 'Dovada calității', col: 2 },
    ],
  },
  {
    id: 'imobil', title: 'Imobil / locație lucrare',
    subtitle: 'Adresă, date cadastrale și caracteristicile locului',
    icon: Home,
    fields: [
      { name: 'imobil_adresa', label: 'Strada', col: 2 },
      { name: 'imobil_nr_strada', label: 'Număr' },
      { name: 'imobil_bloc', label: 'Bloc' },
      { name: 'imobil_scara', label: 'Scară' },
      { name: 'imobil_apartament', label: 'Apartament' },
      { name: 'imobil_etaj', label: 'Etaj' },
      { name: 'imobil_cod_postal', label: 'Cod poștal' },
      { name: 'imobil_localitate', label: 'Localitate' },
      { name: 'imobil_sector_comuna', label: 'Sector / Comună' },
      { name: 'imobil_judet', label: 'Județ' },
      { name: 'imobil_nr_cadastral', label: 'Număr cadastral' },
      { name: 'imobil_carte_funciara', label: 'Carte funciară' },
      { name: 'imobil_suprafata_teren', label: 'Suprafață teren (m²)', type: 'number' },
      { name: 'imobil_suprafata_construita', label: 'Suprafață construită (m²)', type: 'number' },
      { name: 'imobil_destinatie', label: 'Destinație imobil', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'casa_unifamiliala', label: 'Casă unifamilială' },
        { value: 'bloc_apartament', label: 'Bloc / apartament' },
        { value: 'spatiu_comercial', label: 'Spațiu comercial' },
        { value: 'spatiu_industrial', label: 'Spațiu industrial' },
        { value: 'institutie', label: 'Instituție publică' },
        { value: 'teren_liber', label: 'Teren liber' },
      ]},
      { name: 'imobil_regim_inaltime', label: 'Regim înălțime', placeholder: 'P / P+1E ...' },
    ],
  },
  {
    id: 'vgd', title: 'Verificator Gaze Domeniu (VGD)', icon: BadgeCheck,
    subtitle: 'Atestat ANRE pentru verificare proiect documentație',
    fields: [
      { name: 'vgd_nume', label: 'Nume VGD', col: 2 },
      { name: 'vgd_atestat', label: 'Atestat ANRE nr.' },
      { name: 'vgd_categorie_atestat', label: 'Categorie', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'VGD I', label: 'VGD I' },
        { value: 'VGD II', label: 'VGD II' },
      ]},
      { name: 'vgd_valabilitate', label: 'Valabilitate', type: 'date' },
      { name: 'vgd_data_verificare', label: 'Data verificării', type: 'date' },
      { name: 'vgd_status', label: 'Status', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'in_curs', label: 'În curs' },
        { value: 'aprobat', label: 'Aprobat' },
        { value: 'respins', label: 'Respins' },
      ]},
      { name: 'vgd_observatii', label: 'Observații VGD', col: 2, textarea: true },
    ],
  },
  {
    id: 'rte', title: 'Responsabil Tehnic Execuție (RTE)', icon: ShieldCheck,
    subtitle: 'Autorizație ANRE pentru execuția lucrărilor',
    fields: [
      { name: 'rte_nume', label: 'Nume RTE', col: 2 },
      { name: 'rte_autorizatie', label: 'Autorizație ANRE nr.' },
      { name: 'rte_categorie', label: 'Categorie', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'PG IA', label: 'PG IA' },
        { value: 'PG IB', label: 'PG IB' },
        { value: 'PG IIA', label: 'PG IIA' },
        { value: 'PG IIB', label: 'PG IIB' },
      ]},
      { name: 'rte_valabilitate', label: 'Valabilitate', type: 'date' },
      { name: 'rte_data_verificare', label: 'Data verificării', type: 'date' },
      { name: 'rte_status', label: 'Status', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'in_curs', label: 'În curs' },
        { value: 'aprobat', label: 'Aprobat' },
        { value: 'respins', label: 'Respins' },
      ]},
      { name: 'rte_observatii', label: 'Observații RTE', col: 2, textarea: true },
    ],
  },
  {
    id: 'osd', title: 'Operator Sistem Distribuție (OSD)', icon: Building2,
    subtitle: 'Aviz tehnic + contract de racordare',
    fields: [
      { name: 'osd_denumire', label: 'OSD', type: 'select', col: 2, options: [
        { value: '', label: '— selectați operator —' },
        { value: 'DELGAZ GRID', label: 'DELGAZ GRID' },
        { value: 'Distrigaz Sud Rețele', label: 'Distrigaz Sud Rețele (ENGIE)' },
        { value: 'ENGIE Romania', label: 'ENGIE Romania' },
        { value: 'GMR Energy', label: 'GMR Energy' },
        { value: 'Premier Energy Distribution', label: 'Premier Energy Distribution' },
        { value: 'Altul', label: 'Altul' },
      ]},
      { name: 'osd_aviz_tehnic_nr', label: 'Aviz tehnic OSD nr.' },
      { name: 'osd_aviz_tehnic_data', label: 'Data aviz tehnic', type: 'date' },
      { name: 'osd_contract_racordare_nr', label: 'Contract racordare nr.' },
      { name: 'osd_contract_racordare_data', label: 'Data contract', type: 'date' },
      { name: 'osd_responsabil_email', label: 'Email responsabil OSD', type: 'email' },
      { name: 'osd_responsabil_telefon', label: 'Telefon responsabil OSD' },
    ],
  },
  {
    id: 'contract', title: 'Contracte și autorizații ANRE', icon: FileSignature,
    subtitle: 'Proiectant, executant, autorizație construire',
    fields: [
      { name: 'contract_proiectare_nr', label: 'Contract proiectare nr.' },
      { name: 'contract_proiectare_data', label: 'Data contract', type: 'date' },
      { name: 'proiectant_firma', label: 'Firmă proiectantă', col: 2 },
      { name: 'proiectant_atestat_anre', label: 'Atestat ANRE proiectant', placeholder: 'PG.A / PG.B' },
      { name: 'executant_firma', label: 'Firmă executantă', col: 2 },
      { name: 'executant_autorizatie_anre', label: 'Autorizație ANRE executant', placeholder: 'ED.IB / ED.IT' },
      { name: 'autorizatie_construire', label: 'Autorizație construire nr.' },
      { name: 'data_autorizatie_construire', label: 'Data autorizație construire', type: 'date' },
    ],
  },
  {
    id: 'documente', title: 'Documente atașate (checklist)', icon: ClipboardCheck,
    subtitle: 'Bifați documentele atașate dosarului',
    fields: [
      { name: 'doc_ci_beneficiar', label: 'Copie CI / pașaport beneficiar', type: 'checkbox' },
      { name: 'doc_extras_cf', label: 'Extras Carte Funciară (max 30 zile)', type: 'checkbox' },
      { name: 'doc_plan_situatie', label: 'Plan situație (sc. 1:500)', type: 'checkbox' },
      { name: 'doc_plan_incadrare', label: 'Plan încadrare (sc. 1:5000–1:10000)', type: 'checkbox' },
      { name: 'doc_aviz_osd', label: 'Aviz tehnic OSD', type: 'checkbox' },
      { name: 'doc_schita_instalatie', label: 'Schiță instalație utilizare', type: 'checkbox' },
      { name: 'doc_memoriu_tehnic', label: 'Memoriu tehnic', type: 'checkbox' },
      { name: 'doc_calcule_debit', label: 'Calcule debit + pierderi presiune', type: 'checkbox' },
      { name: 'doc_borderou_conducte', label: 'Borderou conducte', type: 'checkbox' },
      { name: 'doc_autorizatie_construire_doc', label: 'Autorizație construire (dacă există)', type: 'checkbox' },
      { name: 'doc_observatii', label: 'Observații documente', col: 2, textarea: true },
    ],
  },
  // ============================ V4.12 — MEMORIU TEHNIC ============================
  // Capitole obligatorii într-un memoriu tehnic complet, conform Ordin ANRE
  // 89/2018 (Normele tehnice pentru proiectarea, executarea și exploatarea
  // sistemelor de alimentare cu gaze naturale) + HG 907/2016 (conținut cadru
  // documentații tehnico-economice).
  {
    id: 'memoriu_general', title: 'Memoriu — Cap. 1: Date generale obiectiv', icon: FileSignature,
    subtitle: 'Denumire, scop, amplasament, beneficiar, proiectant, executant',
    fields: [
      { name: 'mem_denumire_obiectiv', label: 'Denumirea obiectivului', col: 2,
        placeholder: 'ex: „Branșament gaze naturale presiune medie pentru imobil str. ..."' },
      { name: 'mem_scop_lucrare', label: 'Scopul lucrării', col: 2, textarea: true },
      { name: 'mem_beneficiar', label: 'Beneficiar (se preia automat din date solicitant)', col: 2 },
      { name: 'mem_amplasament', label: 'Amplasament complet (se preia automat din date imobil)', col: 2 },
      { name: 'mem_categoria_importanta', label: 'Categoria de importanță', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'D-redusa', label: 'D — redusă' },
        { value: 'C-normala', label: 'C — normală' },
        { value: 'B-deosebita', label: 'B — deosebită' },
        { value: 'A-exceptionala', label: 'A — excepțională' },
      ]},
      { name: 'mem_clasa_importanta', label: 'Clasa de importanță seismică', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'IV', label: 'IV — construcții obișnuite' },
        { value: 'III', label: 'III — construcții semnificative' },
        { value: 'II', label: 'II — construcții deosebite' },
        { value: 'I', label: 'I — construcții excepționale' },
      ]},
    ],
  },
  {
    id: 'memoriu_existenta', title: 'Memoriu — Cap. 2: Situația existentă', icon: Building2,
    subtitle: 'Rețea, presiuni, capacitate, consumatori existenți',
    fields: [
      { name: 'mem_retea_existenta', label: 'Rețea de distribuție în zonă', col: 2, textarea: true,
        placeholder: 'Material, diametru, presiune, anul construirii' },
      { name: 'mem_presiune_existenta', label: 'Presiune nominală existentă', placeholder: 'ex: 2 bar (PM)' },
      { name: 'mem_capacitate_existenta', label: 'Capacitate disponibilă (m³/h)', type: 'number', step: '0.1' },
      { name: 'mem_nr_consumatori_existenti', label: 'Nr. consumatori existenți', type: 'number' },
      { name: 'mem_instalatie_existenta', label: 'Instalație existentă (dacă există)', col: 2, textarea: true },
      { name: 'mem_sursa_alimentare', label: 'Sursa de alimentare (SRM/PRM)', col: 2 },
    ],
  },
  {
    id: 'memoriu_necesitate', title: 'Memoriu — Cap. 3: Necesitate & oportunitate', icon: Sparkles,
    subtitle: 'Motivarea investiției, dezvoltare perspectivă',
    fields: [
      { name: 'mem_motivare_investitie', label: 'Motivare investiție', col: 2, textarea: true,
        placeholder: 'Ex: dezvoltare urbanistică, cerere de racordare, creștere consum...' },
      { name: 'mem_dezvoltare_perspectiva', label: 'Dezvoltare în perspectivă (5-10 ani)', col: 2, textarea: true },
      { name: 'mem_consumatori_estimati_total', label: 'Total consumatori estimați (existenți + noi)', type: 'number' },
      { name: 'mem_debit_estimat_total', label: 'Debit total estimat (m³/h)', type: 'number', step: '0.1' },
    ],
  },
  {
    id: 'memoriu_criterii', title: 'Memoriu — Cap. 4: Criterii proiectare', icon: ClipboardCheck,
    subtitle: 'Normative aplicabile, presiuni, debite, condiții',
    fields: [
      { name: 'mem_normativ_principal', label: 'Normativ principal aplicat', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'NTPEE-2018', label: 'NTPEE 2018 (Ord. ANRE 89/2018)' },
        { value: 'EN-12007', label: 'EN 12007 (rețele distribuție UE)' },
        { value: 'EN-1775', label: 'EN 1775 (instalații utilizare UE)' },
      ]},
      { name: 'mem_normative_secundare', label: 'Normative secundare (separat prin virgulă)', col: 2,
        placeholder: 'ex: SR 8275, ISO 5167, P 100/1' },
      { name: 'mem_presiune_proiectare', label: 'Presiune proiectare (bar)', type: 'number', step: '0.01' },
      { name: 'mem_presiune_testare', label: 'Presiune probă (bar)', type: 'number', step: '0.01' },
      { name: 'mem_temperatura_proiectare', label: 'Temperatură proiectare min./max. (°C)', placeholder: '-20 / +40' },
      { name: 'mem_factori_siguranta', label: 'Factori de siguranță aplicați', col: 2, textarea: true },
    ],
  },
  {
    id: 'memoriu_geotehnic', title: 'Memoriu — Cap. 5: Studiu geotehnic', icon: Wrench,
    subtitle: 'Condiții teren, fundație, riscuri',
    fields: [
      { name: 'mem_categorie_teren', label: 'Categorie teren', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: '1', label: '1 — terenuri normale' },
        { value: '2', label: '2 — terenuri cu condiții speciale' },
        { value: '3', label: '3 — terenuri dificile (umpluturi, alunecări)' },
      ]},
      { name: 'mem_apa_subterana', label: 'Adâncime apă subterană (m)', type: 'number', step: '0.1' },
      { name: 'mem_zonarea_seismica', label: 'Zonarea seismică (ag)', placeholder: 'ex: 0.20g (București)' },
      { name: 'mem_perioada_control_tc', label: 'Perioada de control Tc (s)', placeholder: 'ex: 1.6 s' },
      { name: 'mem_riscuri_specifice', label: 'Riscuri specifice (inundații, alunecări, infiltrații gaze)', col: 2, textarea: true },
      { name: 'mem_studiu_geo_nr', label: 'Studiu geotehnic nr.', placeholder: 'opțional' },
      { name: 'mem_studiu_geo_elaborator', label: 'Elaborator studiu geotehnic' },
    ],
  },
  {
    id: 'memoriu_psi', title: 'Memoriu — Cap. 6: PSI & siguranță', icon: ShieldCheck,
    subtitle: 'Ventilare, detectare scăpări, evacuare, închidere urgență',
    fields: [
      { name: 'mem_ventilare_solutie', label: 'Soluție ventilare încăperi gazificate', col: 2, textarea: true,
        placeholder: 'Tip ventilare (naturală/mecanică), debit aer, ori sub-aspirație' },
      { name: 'mem_volum_minim_incapere', label: 'Volum minim încăpere (m³)', type: 'number', step: '0.1' },
      { name: 'mem_detectie_scapari', label: 'Sistem detecție scăpări', col: 2,
        placeholder: 'Tip detector, marcă, nr. dispozitive' },
      { name: 'mem_evacuare_gaze_arse', label: 'Sistem evacuare gaze arse', col: 2, textarea: true,
        placeholder: 'Coș comun, individual, evacuare forțată, înălțime' },
      { name: 'mem_inchidere_urgenta', label: 'Soluție închidere de urgență', col: 2, textarea: true },
      { name: 'mem_masuri_protectie_munca', label: 'Măsuri protecția muncii pe șantier', col: 2, textarea: true },
    ],
  },
  {
    id: 'memoriu_probe', title: 'Memoriu — Cap. 7: Probe execuție & recepție', icon: BadgeCheck,
    subtitle: 'Probe rezistență, etanșeitate, recepție lucrări',
    fields: [
      { name: 'mem_proba_rezistenta_p', label: 'Probă rezistență — presiune (bar)', type: 'number', step: '0.01' },
      { name: 'mem_proba_rezistenta_durata', label: 'Probă rezistență — durată (ore)', type: 'number' },
      { name: 'mem_proba_etanseitate_p', label: 'Probă etanșeitate — presiune (bar)', type: 'number', step: '0.01' },
      { name: 'mem_proba_etanseitate_durata', label: 'Probă etanșeitate — durată (ore)', type: 'number' },
      { name: 'mem_fluid_probe', label: 'Fluid utilizat la probe', type: 'select', options: [
        { value: 'aer', label: 'Aer comprimat' }, { value: 'azot', label: 'Azot' }, { value: 'apa', label: 'Apă' },
      ]},
      { name: 'mem_pv_receptie_format', label: 'Format PV recepție', placeholder: 'Conform anexa Ord. ANRE 89/2018' },
      { name: 'mem_observatii_probe', label: 'Observații probe', col: 2, textarea: true },
    ],
  },
];

// ---- Date tehnice specifice PER SUBDOMENIU ----------------------------------
const SUBDOMAIN_CONFIG = {
  bransamente: {
    label: 'Branșamente gaze naturale',
    subtitle: 'Formular exhaustiv ANRE/OSD — cerere racordare + memoriu tehnic',
    consum: {
      id: 'consum', title: 'Consum și caracteristici instalație', icon: Gauge,
      subtitle: 'Aparate consum, debit, presiune furnizată',
      fields: [
        { name: 'consum_categorie', label: 'Categorie consumator', type: 'select', options: [
          { value: 'casnic', label: 'Casnic' },
          { value: 'non_casnic', label: 'Non-casnic' },
          { value: 'industrial', label: 'Industrial' },
          { value: 'agricol', label: 'Agricol' },
        ]},
        { name: 'consum_debit_instalat', label: 'Debit instalat total (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_debit_nominal_contor', label: 'Debit nominal contor (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_presiune_furnizata', label: 'Presiune furnizată', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'joasa', label: 'Joasă (< 100 mbar)' },
          { value: 'medie', label: 'Medie (0.1 – 6 bar)' },
          { value: 'inalta', label: 'Înaltă (> 6 bar)' },
        ]},
        { name: 'consum_putere_termica', label: 'Putere termică totală (kW)', type: 'number', step: '0.1' },
        { name: 'consum_aragaz', label: 'Aragaze (buc.)', type: 'number' },
        { name: 'consum_centrala', label: 'Centrale termice (buc.)', type: 'number' },
        { name: 'consum_boiler', label: 'Boilere (buc.)', type: 'number' },
        { name: 'consum_semineu', label: 'Șeminee gaz (buc.)', type: 'number' },
        { name: 'consum_arzator_industrial', label: 'Arzătoare industriale (buc.)', type: 'number' },
        { name: 'consum_alte_aparate', label: 'Alte aparate', col: 2 },
      ],
    },
    tehnic: {
      id: 'tehnic', title: 'Proiect tehnic branșament', icon: Wrench,
      subtitle: 'Caracteristici constructive: conductă, PRM, contor',
      fields: [
        { name: 'tehnic_punct_racordare', label: 'Punct de racordare', col: 2 },
        { name: 'tehnic_lungime_bransament', label: 'Lungime branșament (m)', type: 'number', step: '0.1' },
        { name: 'tehnic_diametru_conducta', label: 'Diametru conductă', type: 'select', options: [
          { value: '', label: '— selectați —' },
          ...['DN 20','DN 25','DN 32','DN 40','DN 50','DN 63','DN 75','DN 90','DN 110'].map(v=>({value:v,label:v})),
        ]},
        { name: 'tehnic_material_conducta', label: 'Material', type: 'select', options: [
          { value: 'PE100', label: 'PE100' }, { value: 'PE80', label: 'PE80' },
          { value: 'otel', label: 'Oțel' }, { value: 'cupru', label: 'Cupru' },
        ]},
        { name: 'tehnic_adancime_pozare', label: 'Adâncime pozare (m)', type: 'number', step: '0.05' },
        { name: 'tehnic_post_reglare', label: 'Post Reglare-Măsurare (PRM)', col: 2 },
        { name: 'tehnic_tip_contor', label: 'Tip contor', type: 'select', options: [
          { value: '', label: '— selectați —' },
          ...['G-1.6','G-2.5','G-4','G-6','G-10','G-16','G-25'].map(v=>({value:v,label:v})),
        ]},
        { name: 'tehnic_traseu', label: 'Descriere traseu', col: 2, textarea: true },
        { name: 'tehnic_lucrari_arta', label: 'Lucrări de artă (treceri drum, ziduri)', col: 2 },
        { name: 'tehnic_observatii', label: 'Observații tehnice', col: 2, textarea: true },
      ],
    },
  },
  extinderi: {
    label: 'Extinderi conductă distribuție',
    subtitle: 'Date pentru proiect extindere rețea + branșamente generate',
    consum: {
      id: 'consum', title: 'Cerere energetică zonă extindere', icon: Gauge,
      subtitle: 'Debit cumulat + categorii consumatori + ramificații',
      fields: [
        { name: 'consum_categorie', label: 'Tip predominant consumatori', type: 'select', options: [
          { value: 'casnic', label: 'Casnici (majoritar)' },
          { value: 'mixt', label: 'Mixt casnic + non-casnic' },
          { value: 'industrial', label: 'Industrial' },
          { value: 'agricol', label: 'Agricol' },
        ]},
        { name: 'consum_debit_instalat', label: 'Debit total estimat (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_presiune_furnizata', label: 'Presiune rețea', type: 'select', options: [
          { value: 'joasa', label: 'Joasă (<100 mbar)' }, { value: 'redusa', label: 'Redusă (0.1-2 bar)' },
          { value: 'medie', label: 'Medie (2-6 bar)' }, { value: 'inalta', label: 'Înaltă (>6 bar)' },
        ]},
        { name: 'consum_putere_termica', label: 'Putere termică totală (kW)', type: 'number', step: '0.1' },
        { name: 'ext_nr_gospodarii_potentiale', label: 'Nr. gospodării potențiale racordare', type: 'number' },
        { name: 'ext_nr_consumatori_non_casnici', label: 'Nr. consumatori non-casnici', type: 'number' },
        { name: 'ext_debit_pe_strada', label: 'Debit estimat pe străzile principale (m³/h)', type: 'number', step: '0.1' },
        { name: 'ext_indice_racordare', label: 'Indice estimat de racordare (% gospodării)', type: 'number', step: '1',
          hint: 'ex: 70% din gospodării vor cere racordare în 5 ani' },
      ],
    },
    tehnic: {
      id: 'tehnic', title: 'Proiect tehnic extindere', icon: Wrench,
      subtitle: 'Traseu, diametre, branșamente generate, lucrări speciale',
      fields: [
        { name: 'tehnic_punct_racordare', label: 'Punct racordare în rețeaua existentă', col: 2 },
        { name: 'ext_tip_racord', label: 'Tip racordare la rețea', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'inserare_T', label: 'Inserare în T (cuplaj universal)' },
          { value: 'derivatie_clemata', label: 'Derivație clematizată' },
          { value: 'capat_conducta', label: 'La capăt de conductă' },
          { value: 'SRM_existent', label: 'La SRM existent' },
        ]},
        { name: 'tehnic_lungime_bransament', label: 'Lungime totală extindere (m)', type: 'number', step: '0.1' },
        { name: 'tehnic_diametru_conducta', label: 'Diametru conductă principală', type: 'select', options: [
          { value: '', label: '— selectați —' },
          ...['DN 63','DN 75','DN 90','DN 110','DN 125','DN 160','DN 200','DN 250'].map(v=>({value:v,label:v})),
        ]},
        { name: 'ext_diametre_ramificatii', label: 'Diametre ramificații secundare (separate prin /)', col: 2,
          placeholder: 'ex: DN 63 / DN 50 / DN 32' },
        { name: 'tehnic_material_conducta', label: 'Material', type: 'select', options: [
          { value: 'PE100', label: 'PE100 (polietilenă)' }, { value: 'otel', label: 'Oțel' },
        ]},
        { name: 'tehnic_adancime_pozare', label: 'Adâncime pozare (m)', type: 'number', step: '0.05' },
        { name: 'ext_strazi_acoperite', label: 'Străzi acoperite (separate prin virgulă)', col: 2,
          placeholder: 'ex: str. Salcâmilor, str. Florilor, str. Castanilor' },
        { name: 'tehnic_traseu', label: 'Descriere traseu propus (tronsoane, intersecții)', col: 2, textarea: true },
        { name: 'ext_nr_bransamente_estimate', label: 'Nr. branșamente estimate la finalizare', type: 'number' },
        { name: 'ext_traversari_drum', label: 'Nr. traversări sub drum', type: 'number' },
        { name: 'ext_traversari_speciale', label: 'Traversări speciale (pod, cale ferată, curs apă)', col: 2, textarea: true },
        { name: 'tehnic_lucrari_arta', label: 'Lucrări de artă (subansamble, protecții suplimentare)', col: 2, textarea: true },
        { name: 'ext_pose_speciala', label: 'Soluții pose specială (foraj orizontal dirijat, etc.)', col: 2 },
        { name: 'tehnic_observatii', label: 'Observații finale', col: 2, textarea: true },
      ],
    },
  },
  'instalatii-utilizare': {
    label: 'Instalații utilizare gaze naturale',
    subtitle: 'Conducte interioare, coloane, aparate, ventilare, evacuare gaze arse',
    consum: {
      id: 'consum', title: 'Aparate consum (detaliat per cameră)', icon: Gauge,
      subtitle: 'Inventar aparate + putere termică + cameră de amplasare',
      fields: [
        { name: 'consum_categorie', label: 'Categorie', type: 'select', options: [
          { value: 'casnic', label: 'Casnic' },
          { value: 'non_casnic', label: 'Non-casnic' },
          { value: 'colectiv_bloc', label: 'Colectiv (bloc cu coloane comune)' },
        ]},
        { name: 'consum_debit_instalat', label: 'Debit instalat total (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_putere_termica', label: 'Putere termică totală (kW)', type: 'number', step: '0.1' },
        { name: 'consum_aragaz', label: 'Aragaze', type: 'number' },
        { name: 'iu_aragaz_putere_unit', label: 'Putere aragaz unitar (kW)', type: 'number', step: '0.1', placeholder: '8-10' },
        { name: 'consum_centrala', label: 'Centrale termice', type: 'number' },
        { name: 'iu_centrala_putere_unit', label: 'Putere centrală unitar (kW)', type: 'number', step: '0.1', placeholder: '24-35' },
        { name: 'iu_centrala_tip', label: 'Tip centrală', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'condensare', label: 'În condensare' },
          { value: 'classic_tiraj_natural', label: 'Clasică, tiraj natural' },
          { value: 'tiraj_fortat', label: 'Cu tiraj forțat (cameră etanșă)' },
        ]},
        { name: 'consum_boiler', label: 'Boilere', type: 'number' },
        { name: 'consum_semineu', label: 'Șeminee', type: 'number' },
        { name: 'iu_alte_aparate_detaliat', label: 'Alte aparate (detaliere putere & nr.)', col: 2, textarea: true },
      ],
    },
    tehnic: {
      id: 'tehnic', title: 'Instalație interioară — conducte & coloane', icon: Wrench,
      subtitle: 'Coloane, ramificații, robineți, fixare, distanțe normate',
      fields: [
        { name: 'tehnic_punct_racordare', label: 'Punct intrare în clădire (PRM / robinet)', col: 2 },
        { name: 'iu_nr_coloane', label: 'Nr. coloane verticale', type: 'number' },
        { name: 'iu_pozitie_coloane', label: 'Poziție coloane', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'interior', label: 'În interiorul clădirii' },
          { value: 'exterior_perete', label: 'Exterior — pe perete' },
          { value: 'exterior_balcoane', label: 'Exterior — prin balcoane deschise' },
        ]},
        { name: 'tehnic_lungime_bransament', label: 'Lungime totală conducte interioare (m)', type: 'number', step: '0.1' },
        { name: 'tehnic_diametru_conducta', label: 'Diametru coloană principală', type: 'select', options: [
          { value: '', label: '— selectați —' },
          ...['DN 15','DN 20','DN 25','DN 32','DN 40','DN 50'].map(v=>({value:v,label:v})),
        ]},
        { name: 'iu_diametre_derivatii', label: 'Diametre derivații (separate prin /)', col: 2, placeholder: 'ex: DN 20 / DN 15' },
        { name: 'tehnic_material_conducta', label: 'Material conducte interioare', type: 'select', options: [
          { value: 'otel', label: 'Oțel (sudat sau filetat)' },
          { value: 'cupru', label: 'Cupru' },
          { value: 'inox_corugat', label: 'Inox flexibil corugat' },
        ]},
        { name: 'iu_imbinari', label: 'Tip îmbinări', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'sudate', label: 'Sudate (oțel)' },
          { value: 'filetate', label: 'Filetate (cu garnitură)' },
          { value: 'sertizate', label: 'Sertizate (inox)' },
          { value: 'lipite', label: 'Lipite (cupru)' },
        ]},
        { name: 'iu_montaj', label: 'Mod montaj predominant', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'aparent', label: 'Aparent (recomandat)' },
          { value: 'mascat_protectie', label: 'Mascat cu protecție (cu acces)' },
          { value: 'in_canal', label: 'În canal ventilat' },
        ]},
        { name: 'iu_robineti_secționare', label: 'Nr. robineți secționare', type: 'number' },
        { name: 'tehnic_post_reglare', label: 'Tip PRM / regulator (intrare)', col: 2 },
        { name: 'tehnic_tip_contor', label: 'Contor', type: 'select', options: [
          { value: '', label: '—' },
          ...['G-1.6','G-2.5','G-4','G-6','G-10'].map(v=>({value:v,label:v})),
        ]},
        { name: 'tehnic_traseu', label: 'Descriere traseu intern (text)', col: 2, textarea: true },
      ],
    },
  },
  'studii-fezabilitate': {
    label: 'Studii de fezabilitate gaze',
    subtitle: 'Analiză tehnico-economică conform HG 907/2016 — minim 2 variante + indicatori',
    consum: {
      id: 'consum', title: 'Cerere estimată zonă studiu', icon: Gauge,
      subtitle: 'Populație, gospodării, consumatori estimați, cerere energetică',
      fields: [
        { name: 'consum_categorie', label: 'Tip zonă', type: 'select', options: [
          { value: 'rurala', label: 'Rurală' },
          { value: 'urbana_rezidentiala', label: 'Urbană rezidențială' },
          { value: 'urbana_mixta', label: 'Urbană mixtă' },
          { value: 'industrial', label: 'Industrial' },
          { value: 'periurbana', label: 'Periurbană / sat aparținător' },
        ]},
        { name: 'sf_populatie_zona', label: 'Populație zonă studiu (pers.)', type: 'number' },
        { name: 'sf_nr_gospodarii', label: 'Nr. gospodării', type: 'number' },
        { name: 'sf_grad_racordare_estimat', label: 'Grad de racordare estimat (%)', type: 'number',
          hint: 'Procent gospodării care vor solicita racordare în 5 ani' },
        { name: 'consum_debit_instalat', label: 'Debit cumulat estimat (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_putere_termica', label: 'Putere termică estimată (kW)', type: 'number', step: '0.1' },
        { name: 'sf_consumatori_industriali', label: 'Consumatori industriali (detaliere)', col: 2, textarea: true },
      ],
    },
    tehnic: {
      id: 'tehnic', title: 'Soluție tehnică — variante & indicatori', icon: Wrench,
      subtitle: 'Min. 2 variante (HG 907/2016) + indicatori VAN/IRR/payback',
      fields: [
        { name: 'sf_varianta_1_titlu', label: 'Varianta 1 — titlu scurt', placeholder: 'ex: Alimentare din SRM existent' },
        { name: 'sf_varianta_1_lungime', label: 'V1 — lungime rețea (km)', type: 'number', step: '0.01' },
        { name: 'sf_varianta_1_cost_eur', label: 'V1 — cost investiție (EUR)', type: 'number', step: '1000' },
        { name: 'sf_varianta_1_descriere', label: 'V1 — descriere & avantaje/dezavantaje', col: 2, textarea: true },
        { name: 'sf_varianta_2_titlu', label: 'Varianta 2 — titlu scurt', placeholder: 'ex: Alimentare din punct nou' },
        { name: 'sf_varianta_2_lungime', label: 'V2 — lungime rețea (km)', type: 'number', step: '0.01' },
        { name: 'sf_varianta_2_cost_eur', label: 'V2 — cost investiție (EUR)', type: 'number', step: '1000' },
        { name: 'sf_varianta_2_descriere', label: 'V2 — descriere & avantaje/dezavantaje', col: 2, textarea: true },
        { name: 'sf_varianta_recomandata', label: 'Varianta recomandată', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: '1', label: 'Varianta 1' },
          { value: '2', label: 'Varianta 2' },
        ]},
        { name: 'sf_indicator_van', label: 'VAN (Valoarea Actualizată Netă, EUR)', type: 'number', step: '1000' },
        { name: 'sf_indicator_irr', label: 'IRR / TIR (%)', type: 'number', step: '0.1' },
        { name: 'sf_rata_actualizare', label: 'Rată actualizare folosită (%)', type: 'number', step: '0.1',
          hint: 'ex: 5% (rata recomandată CE pentru fonduri europene)' },
        { name: 'sf_payback_ani', label: 'Perioadă recuperare (ani)', type: 'number', step: '0.1' },
        { name: 'sf_durata_executie_luni', label: 'Durată execuție estimată (luni)', type: 'number' },
        { name: 'sf_cost_unitar', label: 'Cost unitar (EUR/km)', type: 'number', step: '100' },
        { name: 'sf_surse_finantare', label: 'Surse finanțare', col: 2, textarea: true,
          placeholder: 'ex: 60% fonduri UE / PNRR, 30% buget OSD, 10% beneficiari' },
        { name: 'tehnic_observatii', label: 'Concluzii fezabilitate + recomandare finală', col: 2, textarea: true },
      ],
    },
  },
  modernizari: {
    label: 'Modernizări / Înlocuiri / Devieri',
    subtitle: 'Lucrări pe rețele existente cu inventar stare actuală + soluție de reabilitare',
    consum: {
      id: 'consum', title: 'Inventar existent + lucrare propusă', icon: Gauge,
      subtitle: 'Stare actuală vs propusă, motiv lucrare, impact consumatori',
      fields: [
        { name: 'consum_categorie', label: 'Tip lucrare', type: 'select', options: [
          { value: 'modernizare', label: 'Modernizare (creștere capacitate)' },
          { value: 'inlocuire_uzura', label: 'Înlocuire (uzură fizică)' },
          { value: 'inlocuire_otel_pe', label: 'Înlocuire oțel → PE100' },
          { value: 'deviere', label: 'Deviere (relocare traseu)' },
          { value: 'imbinare_reabilitare', label: 'Îmbinare / interconectare rețele' },
          { value: 'modernizare_prm', label: 'Modernizare PRM / SRM' },
        ]},
        { name: 'mod_an_pif_existent', label: 'An punere în funcțiune (existent)', type: 'number', placeholder: '1985' },
        { name: 'mod_material_existent', label: 'Material existent', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'otel_galvanizat', label: 'Oțel galvanizat' },
          { value: 'otel_negru', label: 'Oțel negru' },
          { value: 'fonta', label: 'Fontă' },
          { value: 'PE63', label: 'PE63 (vechi)' },
          { value: 'PE80', label: 'PE80' },
        ]},
        { name: 'mod_diametru_existent', label: 'Diametru existent (DN)', placeholder: 'DN 50' },
        { name: 'mod_stare_actuala', label: 'Stare actuală rețea', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'buna', label: 'Bună (cu uzură normală)' },
          { value: 'medie', label: 'Medie (defecte localizate)' },
          { value: 'critica', label: 'Critică (pierderi multiple, coroziune)' },
        ]},
        { name: 'mod_defecte_identificate', label: 'Defecte identificate', col: 2, textarea: true,
          placeholder: 'ex: pierderi în 3 zone, coroziune externă, fitinguri uzate' },
        { name: 'consum_debit_instalat', label: 'Debit existent (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_debit_nominal_contor', label: 'Debit propus nou (m³/h)', type: 'number', step: '0.1' },
        { name: 'consum_putere_termica', label: 'Putere termică afectată (kW)', type: 'number', step: '0.1' },
        { name: 'mod_motivul_lucrarii', label: 'Motivul lucrării (detaliat)', col: 2, textarea: true },
      ],
    },
    tehnic: {
      id: 'tehnic', title: 'Soluție tehnică reabilitare', icon: Wrench,
      subtitle: 'Tronsoane afectate + soluții temporare + impact consumatori',
      fields: [
        { name: 'tehnic_punct_racordare', label: 'Tronson afectat (de la → până la)', col: 2 },
        { name: 'tehnic_lungime_bransament', label: 'Lungime tronson (m)', type: 'number', step: '0.1' },
        { name: 'tehnic_diametru_conducta', label: 'Diametru nou', type: 'select', options: [
          { value: '', label: '—' },
          ...['DN 25','DN 32','DN 40','DN 50','DN 63','DN 75','DN 90','DN 110','DN 125','DN 160'].map(v=>({value:v,label:v})),
        ]},
        { name: 'tehnic_material_conducta', label: 'Material nou', type: 'select', options: [
          { value: 'PE100', label: 'PE100' }, { value: 'otel', label: 'Oțel' },
        ]},
        { name: 'mod_metoda_pose', label: 'Metodă de pose pentru înlocuire', type: 'select', options: [
          { value: '', label: '— selectați —' },
          { value: 'sant_deschis', label: 'Șanț deschis (clasic)' },
          { value: 'cracking_burst', label: 'Pipe cracking / bursting (păstrând tubul vechi)' },
          { value: 'foraj_orizontal_dirijat', label: 'Foraj orizontal dirijat (HDD)' },
          { value: 'relining', label: 'Relining (introducere tub nou prin cel vechi)' },
        ]},
        { name: 'tehnic_post_reglare', label: 'Modificare PRM / contor (dacă e cazul)', col: 2 },
        { name: 'tehnic_traseu', label: 'Descriere traseu existent vs nou (dacă e deviere)', col: 2, textarea: true },
        { name: 'mod_solutie_bypass', label: 'Soluție temporară pe durata lucrărilor', col: 2, textarea: true,
          placeholder: 'ex: by-pass cu conducte temporare, întrerupere planificată în 2 etape...' },
        { name: 'mod_nr_consumatori_afectati', label: 'Nr. consumatori afectați pe durata lucrării', type: 'number' },
        { name: 'mod_durata_intrerupere_ore', label: 'Durată întrerupere estimată (ore)', type: 'number' },
        { name: 'tehnic_lucrari_arta', label: 'Lucrări speciale (traversări, etc.)', col: 2, textarea: true },
        { name: 'tehnic_observatii', label: 'Observații + comunicare consumatori', col: 2, textarea: true },
      ],
    },
  },
};

function fieldVisible(field, data) {
  if (!field.condition) return true;
  for (const [k, v] of Object.entries(field.condition)) {
    if (data[`solicitant_${k}`] !== v) return false;
  }
  return true;
}

export default function GasSubdomain() {
  const { subdomain } = useParams();
  const cfg = SUBDOMAIN_CONFIG[subdomain];
  const [data, setData] = useState({ solicitant_tip: 'persoana_fizica' });
  const [completion, setCompletion] = useState(null);
  const [busy, setBusy] = useState(false);
  const [openSection, setOpenSection] = useState('solicitant');
  const [validation, setValidation] = useState({});
  const { spellCheckOn, SpellCheckBanner } = useSpellCheck();

  const sections = cfg
    ? [COMMON_SECTIONS[0], COMMON_SECTIONS[1], cfg.consum, cfg.tehnic, ...COMMON_SECTIONS.slice(2)]
    : COMMON_SECTIONS;

  const load = async () => {
    if (!cfg) return;
    try {
      const { data: payload } = await api.get(`/project/gas/${subdomain}`);
      setData({ solicitant_tip: 'persoana_fizica', ...(payload.data || {}) });
      setCompletion(payload.completion);
    } catch (e) {
      toast.error('Eroare la încărcarea datelor');
    }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [subdomain]);

  const set = (name) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked
            : e.target.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value))
            : e.target.value;
    setData((d) => ({ ...d, [name]: v }));
  };

  const validateCnpCui = async (field, value) => {
    if (!value || !value.trim()) {
      setValidation((v) => ({ ...v, [field]: null }));
      return;
    }
    const kind = (data.solicitant_tip === 'persoana_juridica') ? 'cui' : 'cnp';
    try {
      const { data: res } = await api.post('/validate/ro', { kind, value });
      setValidation((v) => ({ ...v, [field]: res }));
    } catch { /* silent */ }
  };

  const save = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.put(`/project/gas/${subdomain}`, data);
      setCompletion(res.completion);
      toast.success(`Salvat — ${res.completion.overall_percent}%`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare salvare');
    } finally { setBusy(false); }
  };

  if (!cfg) {
    return (
      <AppShell title="Subdomeniu necunoscut" subtitle="Verifică URL-ul">
        <div className="p-8 bg-red-50 border border-red-200 rounded">
          Subdomeniul „{subdomain}" nu este recunoscut.
        </div>
      </AppShell>
    );
  }

  const totalCompletion = completion?.overall_percent ?? 0;

  return (
    <AppShell title={cfg.label} subtitle={cfg.subtitle}>
      <SpellCheckBanner />
      <div className="bg-black text-white p-5 md:p-6 mb-6 rounded-sm" data-testid="gas-completion-banner">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// Completare dosar</div>
            <div className="text-2xl md:text-3xl font-bold mt-1 tracking-tight">{totalCompletion}%</div>
            <div className="text-xs text-gray-400 mt-1">
              {completion?.filled || 0} câmpuri completate
            </div>
          </div>
          <button
            data-testid="gas-save-btn"
            onClick={save}
            disabled={busy}
            className="bg-[#FFB300] hover:bg-amber-400 text-black font-semibold px-5 md:px-6 py-2.5 md:py-3 flex items-center justify-center gap-2 transition disabled:opacity-50 rounded-sm w-full md:w-auto"
          >
            <Save className="w-4 h-4" />
            {busy ? 'Se salvează...' : 'Salvează formularul'}
          </button>
        </div>
        <div className="h-2 bg-gray-800 mt-4">
          <div className="h-2 bg-[#FFB300] transition-all" style={{ width: `${totalCompletion}%` }} />
        </div>
      </div>

      <div className="space-y-3" data-testid="gas-sections">
        {sections.map((section) => {
          const Icon = section.icon || Sparkles;
          const sc = completion?.sections?.[section.id] || { filled: 0, total: section.fields.length, percent: 0 };
          const isOpen = openSection === section.id;
          return (
            <div key={section.id} className="bg-white border border-gray-200 rounded-sm" data-testid={`gas-section-${section.id}`}>
              <button
                type="button"
                onClick={() => setOpenSection(isOpen ? null : section.id)}
                className="w-full px-4 md:px-5 py-3 md:py-4 flex items-center gap-3 md:gap-4 hover:bg-gray-50 transition"
              >
                <div className="w-8 h-8 md:w-10 md:h-10 bg-black text-[#FFB300] flex items-center justify-center rounded-sm shrink-0">
                  <Icon className="w-4 h-4 md:w-5 md:h-5" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="font-semibold text-[14px] md:text-[15px] truncate">{section.title}</div>
                  <div className="text-[11px] md:text-xs text-gray-500 mt-0.5 truncate">{section.subtitle}</div>
                </div>
                <div className="hidden md:flex flex-col items-end shrink-0">
                  <div className="text-xs font-mono uppercase tracking-wider text-gray-500">{sc.filled}/{sc.total}</div>
                  <div className="w-24 lg:w-32 h-1 bg-gray-100 mt-1">
                    <div className="h-1 bg-[#FFB300]" style={{ width: `${sc.percent}%` }} />
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">{sc.percent}%</div>
                </div>
                <div className="md:hidden text-[10px] font-mono text-gray-500">{sc.percent}%</div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
              </button>

              {isOpen && (
                <div className="border-t border-gray-200 grid sm:grid-cols-2 gap-px bg-gray-100">
                  {section.fields.filter(f => fieldVisible(f, data)).map((f) => (
                    <FieldRow
                      key={f.name}
                      field={f}
                      value={data[f.name]}
                      onChange={set(f.name)}
                      onBlur={() => f.validate === 'cnp_cui' && validateCnpCui(f.name, data[f.name])}
                      validation={validation[f.name]}
                      spellCheck={spellCheckOn}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 md:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button onClick={save} disabled={busy} className="amber-btn disabled:opacity-50" data-testid="gas-save-btn-bottom">
          <Save className="w-4 h-4" />
          {busy ? 'Se salvează...' : 'Salvează formularul'}
        </button>
        <span className="text-xs text-gray-500">
          Datele sunt persistate pe proiectul activ și folosite automat la generarea documentelor.
        </span>
      </div>
    </AppShell>
  );
}

function FieldRow({ field, value, onChange, onBlur, validation, spellCheck = true }) {
  const isCheckbox = field.type === 'checkbox';
  const isTextarea = field.textarea;
  const isSelect = field.type === 'select';
  const cellClass = `bg-white p-3 md:p-4 ${field.col === 2 ? 'sm:col-span-2' : ''}`;

  if (isCheckbox) {
    return (
      <div className={cellClass}>
        <label className="flex items-center gap-3 cursor-pointer" data-testid={`gas-field-${field.name}`}>
          <input type="checkbox" checked={!!value} onChange={onChange} className="w-5 h-5 accent-[#FFB300]" />
          <span className="text-sm font-medium">{field.label}</span>
        </label>
      </div>
    );
  }

  return (
    <div className={cellClass}>
      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-mono">{field.label}</span>
        {field.hint && <span className="text-[10px] text-gray-400 ml-2">· {field.hint}</span>}
      </label>
      {isTextarea ? (
        <textarea rows={3} value={value || ''} onChange={onChange} placeholder={field.placeholder}
          spellCheck={spellCheck}
          className="mt-1.5 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30"
          data-testid={`gas-field-${field.name}`} />
      ) : isSelect ? (
        <select value={value ?? ''} onChange={onChange}
          className="mt-1.5 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30 bg-white"
          data-testid={`gas-field-${field.name}`}>
          {field.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input type={field.type || 'text'} step={field.step} value={value ?? ''} onChange={onChange} onBlur={onBlur} placeholder={field.placeholder}
          spellCheck={field.type === 'email' || field.type === 'number' || field.type === 'date' ? false : spellCheck}
          className={`mt-1.5 w-full border ${
            validation?.valid === false ? 'border-red-500' :
            validation?.valid === true ? 'border-green-500' :
            'border-gray-300'
          } px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30`}
          data-testid={`gas-field-${field.name}`} />
      )}
      {validation && (
        <div className={`text-[11px] mt-1 flex items-center gap-1 ${validation.valid ? 'text-green-600' : 'text-red-600'}`}>
          {validation.valid ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
          {validation.message}
        </div>
      )}
    </div>
  );
}
