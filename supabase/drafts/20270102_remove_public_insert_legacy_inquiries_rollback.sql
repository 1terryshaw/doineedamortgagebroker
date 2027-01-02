-- DRAFT, NOT APPLIED. Manual review only. Do not apply automatically.
-- Check other client applications and frozen directories before applying.
-- Source: db-policies.json (2027-01-02), 63 public legacy inquiry tables.
-- Confirm RLS is enabled and recheck live policies and grants for drift first.
-- Leave RLS, read policies, data, service_role and other roles unchanged.
-- Rollback restores the original permissive policies and table grants.
-- PUBLIC was a policy target only. It had no direct INSERT grant.
BEGIN;

CREATE POLICY "Public insert acct_inquiries" ON public.acct_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.acct_inquiries TO anon, authenticated;

CREATE POLICY "Public insert acupuncturist_inquiries" ON public.acupuncturist_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.acupuncturist_inquiries TO anon, authenticated;

CREATE POLICY "Public insert autobody_inquiries" ON public.autobody_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.autobody_inquiries TO anon, authenticated;

CREATE POLICY "Public insert bookkeeper_inquiries" ON public.bookkeeper_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.bookkeeper_inquiries TO anon, authenticated;

CREATE POLICY "Insert only" ON public.bp_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.bp_inquiries TO anon, authenticated;

CREATE POLICY "Public insert camp_inquiries" ON public.camp_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.camp_inquiries TO anon, authenticated;

CREATE POLICY "Public insert canadaforyou_inquiries" ON public.canadaforyou_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.canadaforyou_inquiries TO anon, authenticated;

CREATE POLICY "Public insert caterer_inquiries" ON public.caterer_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.caterer_inquiries TO anon, authenticated;

CREATE POLICY "Public insert chiro_inquiries" ON public.chiro_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.chiro_inquiries TO anon, authenticated;

CREATE POLICY "Public insert cleaning_inquiries" ON public.cleaning_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.cleaning_inquiries TO anon, authenticated;

CREATE POLICY "Public insert cosmetologist_inquiries" ON public.cosmetologist_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.cosmetologist_inquiries TO anon, authenticated;

CREATE POLICY "Public insert inquiries" ON public.dent_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.dent_inquiries TO anon, authenticated;

CREATE POLICY "Public insert derm_inquiries" ON public.derm_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.derm_inquiries TO anon, authenticated;

CREATE POLICY "Public insert detailer_inquiries" ON public.detailer_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.detailer_inquiries TO anon, authenticated;

CREATE POLICY "Public insert dogtrainer_inquiries" ON public.dogtrainer_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.dogtrainer_inquiries TO anon, authenticated;

CREATE POLICY "Public insert driving_instructor_inquiries" ON public.driving_instructor_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.driving_instructor_inquiries TO anon, authenticated;

CREATE POLICY "Public insert electrician_inquiries" ON public.electrician_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.electrician_inquiries TO anon, authenticated;

CREATE POLICY "Public insert eventvenue_inquiries" ON public.eventvenue_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.eventvenue_inquiries TO anon, authenticated;

CREATE POLICY "Public insert finadv_inquiries" ON public.finadv_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.finadv_inquiries TO anon, authenticated;

CREATE POLICY "Public insert financialadvisor_inquiries" ON public.financialadvisor_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.financialadvisor_inquiries TO anon, authenticated;

CREATE POLICY "Public insert fishingguide_inquiries" ON public.fishingguide_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.fishingguide_inquiries TO anon, authenticated;

CREATE POLICY "Public insert florist_inquiries" ON public.florist_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.florist_inquiries TO anon, authenticated;

CREATE POLICY "Public insert general_contractor_inquiries" ON public.general_contractor_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.general_contractor_inquiries TO anon, authenticated;

CREATE POLICY "Public insert glazier_inquiries" ON public.glazier_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.glazier_inquiries TO anon, authenticated;

CREATE POLICY "Public insert homeinsp_inquiries" ON public.homeinsp_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.homeinsp_inquiries TO anon, authenticated;

CREATE POLICY "Public insert huntingoutfitter_inquiries" ON public.huntingoutfitter_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.huntingoutfitter_inquiries TO anon, authenticated;

CREATE POLICY "Public insert hvac_inquiries" ON public.hvac_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.hvac_inquiries TO anon, authenticated;

CREATE POLICY "Public insert immig_inquiries" ON public.immig_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.immig_inquiries TO anon, authenticated;

CREATE POLICY "Anyone can submit inquiries" ON public.inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.inquiries TO anon, authenticated;

CREATE POLICY "Public insert insurance_inquiries" ON public.insurance_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.insurance_inquiries TO anon, authenticated;

CREATE POLICY "Public insert itsupport_inquiries" ON public.itsupport_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.itsupport_inquiries TO anon, authenticated;

CREATE POLICY "Public insert landscaper_inquiries" ON public.landscaper_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.landscaper_inquiries TO anon, authenticated;

CREATE POLICY "Public insert massage_inquiries" ON public.massage_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.massage_inquiries TO anon, authenticated;

CREATE POLICY "Public insert mech_inquiries" ON public.mech_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.mech_inquiries TO anon, authenticated;

CREATE POLICY "Anyone can submit mortgage inquiry" ON public.mortgage_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.mortgage_inquiries TO anon, authenticated;

CREATE POLICY "Public insert moving_inquiries" ON public.moving_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.moving_inquiries TO anon, authenticated;

CREATE POLICY "Public insert nailsalon_inquiries" ON public.nailsalon_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.nailsalon_inquiries TO anon, authenticated;

CREATE POLICY "Public insert naturo_inquiries" ON public.naturo_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.naturo_inquiries TO anon, authenticated;

CREATE POLICY "Public insert notary_inquiries" ON public.notary_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.notary_inquiries TO anon, authenticated;

CREATE POLICY "Public insert obgyn_inquiries" ON public.obgyn_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.obgyn_inquiries TO anon, authenticated;

CREATE POLICY "Public insert on4u_inquiries" ON public.on4u_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.on4u_inquiries TO anon, authenticated;

CREATE POLICY "Public insert optom_inquiries" ON public.optom_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.optom_inquiries TO anon, authenticated;

CREATE POLICY "Public insert orthopedic_surgeon_inquiries" ON public.orthopedic_surgeon_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.orthopedic_surgeon_inquiries TO anon, authenticated;

CREATE POLICY "Public insert painter_inquiries" ON public.painter_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.painter_inquiries TO anon, authenticated;

CREATE POLICY "Public insert pediatrician_inquiries" ON public.pediatrician_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.pediatrician_inquiries TO anon, authenticated;

CREATE POLICY "Public insert pest_control_inquiries" ON public.pest_control_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.pest_control_inquiries TO anon, authenticated;

CREATE POLICY "Public insert petgroomer_inquiries" ON public.petgroomer_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.petgroomer_inquiries TO anon, authenticated;

CREATE POLICY "Public insert petsitter_inquiries" ON public.petsitter_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.petsitter_inquiries TO anon, authenticated;

CREATE POLICY "Public insert photo_inquiries" ON public.photo_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.photo_inquiries TO anon, authenticated;

CREATE POLICY "Public insert physician_inquiries" ON public.physician_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.physician_inquiries TO anon, authenticated;

CREATE POLICY "Public insert physio_inquiries" ON public.physio_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.physio_inquiries TO anon, authenticated;

CREATE POLICY "Public insert plumber_inquiries" ON public.plumber_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.plumber_inquiries TO anon, authenticated;

CREATE POLICY "Public insert realestate_inquiries" ON public.realestate_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.realestate_inquiries TO anon, authenticated;

CREATE POLICY "Public insert roofer_inquiries" ON public.roofer_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.roofer_inquiries TO anon, authenticated;

CREATE POLICY "Public insert skitrip_inquiries" ON public.skitrip_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.skitrip_inquiries TO anon, authenticated;

CREATE POLICY "Public insert ther_inquiries" ON public.ther_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.ther_inquiries TO anon, authenticated;

CREATE POLICY "Public insert tireshop_inquiries" ON public.tireshop_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.tireshop_inquiries TO anon, authenticated;

CREATE POLICY "Public insert trainer_inquiries" ON public.trainer_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.trainer_inquiries TO anon, authenticated;

CREATE POLICY "Public insert tutor_inquiries" ON public.tutor_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.tutor_inquiries TO anon, authenticated;

CREATE POLICY "Public insert unitedstatesforyou_inquiries" ON public.unitedstatesforyou_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.unitedstatesforyou_inquiries TO anon, authenticated;

CREATE POLICY "Public insert vet_inquiries" ON public.vet_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.vet_inquiries TO anon, authenticated;

CREATE POLICY "Public insert webdesign_inquiries" ON public.webdesign_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.webdesign_inquiries TO anon, authenticated;

CREATE POLICY "Public insert weddingphoto_inquiries" ON public.weddingphoto_inquiries
  AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (true);
GRANT INSERT ON TABLE public.weddingphoto_inquiries TO anon, authenticated;

COMMIT;
