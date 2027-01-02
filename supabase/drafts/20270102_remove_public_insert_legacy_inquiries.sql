-- DRAFT, NOT APPLIED. Manual review only. Do not apply automatically.
-- Check other client applications and frozen directories before applying.
-- Source: db-policies.json (2027-01-02), 63 public legacy inquiry tables.
-- Confirm RLS is enabled and recheck live policies and grants for drift first.
-- Leave RLS, read policies, data, service_role and other roles unchanged.
-- Each named policy must exist. A mismatch aborts the transaction.
BEGIN;

DROP POLICY "Public insert acct_inquiries" ON public.acct_inquiries;
REVOKE INSERT ON TABLE public.acct_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert acupuncturist_inquiries" ON public.acupuncturist_inquiries;
REVOKE INSERT ON TABLE public.acupuncturist_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert autobody_inquiries" ON public.autobody_inquiries;
REVOKE INSERT ON TABLE public.autobody_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert bookkeeper_inquiries" ON public.bookkeeper_inquiries;
REVOKE INSERT ON TABLE public.bookkeeper_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Insert only" ON public.bp_inquiries;
REVOKE INSERT ON TABLE public.bp_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert camp_inquiries" ON public.camp_inquiries;
REVOKE INSERT ON TABLE public.camp_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert canadaforyou_inquiries" ON public.canadaforyou_inquiries;
REVOKE INSERT ON TABLE public.canadaforyou_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert caterer_inquiries" ON public.caterer_inquiries;
REVOKE INSERT ON TABLE public.caterer_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert chiro_inquiries" ON public.chiro_inquiries;
REVOKE INSERT ON TABLE public.chiro_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert cleaning_inquiries" ON public.cleaning_inquiries;
REVOKE INSERT ON TABLE public.cleaning_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert cosmetologist_inquiries" ON public.cosmetologist_inquiries;
REVOKE INSERT ON TABLE public.cosmetologist_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert inquiries" ON public.dent_inquiries;
REVOKE INSERT ON TABLE public.dent_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert derm_inquiries" ON public.derm_inquiries;
REVOKE INSERT ON TABLE public.derm_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert detailer_inquiries" ON public.detailer_inquiries;
REVOKE INSERT ON TABLE public.detailer_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert dogtrainer_inquiries" ON public.dogtrainer_inquiries;
REVOKE INSERT ON TABLE public.dogtrainer_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert driving_instructor_inquiries" ON public.driving_instructor_inquiries;
REVOKE INSERT ON TABLE public.driving_instructor_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert electrician_inquiries" ON public.electrician_inquiries;
REVOKE INSERT ON TABLE public.electrician_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert eventvenue_inquiries" ON public.eventvenue_inquiries;
REVOKE INSERT ON TABLE public.eventvenue_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert finadv_inquiries" ON public.finadv_inquiries;
REVOKE INSERT ON TABLE public.finadv_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert financialadvisor_inquiries" ON public.financialadvisor_inquiries;
REVOKE INSERT ON TABLE public.financialadvisor_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert fishingguide_inquiries" ON public.fishingguide_inquiries;
REVOKE INSERT ON TABLE public.fishingguide_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert florist_inquiries" ON public.florist_inquiries;
REVOKE INSERT ON TABLE public.florist_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert general_contractor_inquiries" ON public.general_contractor_inquiries;
REVOKE INSERT ON TABLE public.general_contractor_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert glazier_inquiries" ON public.glazier_inquiries;
REVOKE INSERT ON TABLE public.glazier_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert homeinsp_inquiries" ON public.homeinsp_inquiries;
REVOKE INSERT ON TABLE public.homeinsp_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert huntingoutfitter_inquiries" ON public.huntingoutfitter_inquiries;
REVOKE INSERT ON TABLE public.huntingoutfitter_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert hvac_inquiries" ON public.hvac_inquiries;
REVOKE INSERT ON TABLE public.hvac_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert immig_inquiries" ON public.immig_inquiries;
REVOKE INSERT ON TABLE public.immig_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Anyone can submit inquiries" ON public.inquiries;
REVOKE INSERT ON TABLE public.inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert insurance_inquiries" ON public.insurance_inquiries;
REVOKE INSERT ON TABLE public.insurance_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert itsupport_inquiries" ON public.itsupport_inquiries;
REVOKE INSERT ON TABLE public.itsupport_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert landscaper_inquiries" ON public.landscaper_inquiries;
REVOKE INSERT ON TABLE public.landscaper_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert massage_inquiries" ON public.massage_inquiries;
REVOKE INSERT ON TABLE public.massage_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert mech_inquiries" ON public.mech_inquiries;
REVOKE INSERT ON TABLE public.mech_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Anyone can submit mortgage inquiry" ON public.mortgage_inquiries;
REVOKE INSERT ON TABLE public.mortgage_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert moving_inquiries" ON public.moving_inquiries;
REVOKE INSERT ON TABLE public.moving_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert nailsalon_inquiries" ON public.nailsalon_inquiries;
REVOKE INSERT ON TABLE public.nailsalon_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert naturo_inquiries" ON public.naturo_inquiries;
REVOKE INSERT ON TABLE public.naturo_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert notary_inquiries" ON public.notary_inquiries;
REVOKE INSERT ON TABLE public.notary_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert obgyn_inquiries" ON public.obgyn_inquiries;
REVOKE INSERT ON TABLE public.obgyn_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert on4u_inquiries" ON public.on4u_inquiries;
REVOKE INSERT ON TABLE public.on4u_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert optom_inquiries" ON public.optom_inquiries;
REVOKE INSERT ON TABLE public.optom_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert orthopedic_surgeon_inquiries" ON public.orthopedic_surgeon_inquiries;
REVOKE INSERT ON TABLE public.orthopedic_surgeon_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert painter_inquiries" ON public.painter_inquiries;
REVOKE INSERT ON TABLE public.painter_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert pediatrician_inquiries" ON public.pediatrician_inquiries;
REVOKE INSERT ON TABLE public.pediatrician_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert pest_control_inquiries" ON public.pest_control_inquiries;
REVOKE INSERT ON TABLE public.pest_control_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert petgroomer_inquiries" ON public.petgroomer_inquiries;
REVOKE INSERT ON TABLE public.petgroomer_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert petsitter_inquiries" ON public.petsitter_inquiries;
REVOKE INSERT ON TABLE public.petsitter_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert photo_inquiries" ON public.photo_inquiries;
REVOKE INSERT ON TABLE public.photo_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert physician_inquiries" ON public.physician_inquiries;
REVOKE INSERT ON TABLE public.physician_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert physio_inquiries" ON public.physio_inquiries;
REVOKE INSERT ON TABLE public.physio_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert plumber_inquiries" ON public.plumber_inquiries;
REVOKE INSERT ON TABLE public.plumber_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert realestate_inquiries" ON public.realestate_inquiries;
REVOKE INSERT ON TABLE public.realestate_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert roofer_inquiries" ON public.roofer_inquiries;
REVOKE INSERT ON TABLE public.roofer_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert skitrip_inquiries" ON public.skitrip_inquiries;
REVOKE INSERT ON TABLE public.skitrip_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert ther_inquiries" ON public.ther_inquiries;
REVOKE INSERT ON TABLE public.ther_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert tireshop_inquiries" ON public.tireshop_inquiries;
REVOKE INSERT ON TABLE public.tireshop_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert trainer_inquiries" ON public.trainer_inquiries;
REVOKE INSERT ON TABLE public.trainer_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert tutor_inquiries" ON public.tutor_inquiries;
REVOKE INSERT ON TABLE public.tutor_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert unitedstatesforyou_inquiries" ON public.unitedstatesforyou_inquiries;
REVOKE INSERT ON TABLE public.unitedstatesforyou_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert vet_inquiries" ON public.vet_inquiries;
REVOKE INSERT ON TABLE public.vet_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert webdesign_inquiries" ON public.webdesign_inquiries;
REVOKE INSERT ON TABLE public.webdesign_inquiries FROM PUBLIC, anon, authenticated;

DROP POLICY "Public insert weddingphoto_inquiries" ON public.weddingphoto_inquiries;
REVOKE INSERT ON TABLE public.weddingphoto_inquiries FROM PUBLIC, anon, authenticated;

COMMIT;
