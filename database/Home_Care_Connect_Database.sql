--
-- PostgreSQL database dump
--

\restrict 6BjJjCRn2lcGqLejWd0EOIxOK4xsfpDzer5BsB9Q9FwhOTlgkdzfN8c3PWN6RVn

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-12-13 12:52:58

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 225 (class 1259 OID 33511)
-- Name: care_note; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.care_note (
    id uuid NOT NULL,
    activity_name character varying(255),
    duration_minutes integer NOT NULL,
    noted_date date,
    observations character varying(255),
    home_visit_id uuid
);


ALTER TABLE public.care_note OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 33440)
-- Name: care_recipient; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.care_recipient (
    id uuid NOT NULL,
    address character varying(255),
    first_name character varying(255),
    last_name character varying(255),
    national_id character varying(255),
    phone character varying(255)
);


ALTER TABLE public.care_recipient OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 33450)
-- Name: care_skill; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.care_skill (
    id uuid NOT NULL,
    name character varying(255)
);


ALTER TABLE public.care_skill OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 33456)
-- Name: caregiver; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.caregiver (
    id uuid NOT NULL,
    zone_id uuid,
    first_name character varying(255),
    last_name character varying(255),
    phone character varying(255)
);


ALTER TABLE public.caregiver OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 33464)
-- Name: caregiver_care_skill; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.caregiver_care_skill (
    care_skill_id uuid NOT NULL,
    caregiver_id uuid NOT NULL
);


ALTER TABLE public.caregiver_care_skill OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 33469)
-- Name: home_visit; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.home_visit (
    hours integer NOT NULL,
    visit_date date,
    care_recipient_id uuid,
    caregiver_id uuid,
    id uuid NOT NULL,
    care_type character varying(255),
    status character varying(255),
    CONSTRAINT home_visit_status_check CHECK (((status)::text = ANY ((ARRAY['REQUESTED'::character varying, 'ASSIGNED'::character varying, 'VISITED'::character varying, 'DECLINED'::character varying])::text[])))
);


ALTER TABLE public.home_visit OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 33479)
-- Name: zone; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.zone (
    zone_number integer NOT NULL,
    id uuid NOT NULL,
    name character varying(255)
);


ALTER TABLE public.zone OWNER TO postgres;

--
-- TOC entry 4893 (class 2606 OID 33519)
-- Name: care_note care_note_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.care_note
    ADD CONSTRAINT care_note_pkey PRIMARY KEY (id);


--
-- TOC entry 4881 (class 2606 OID 33449)
-- Name: care_recipient care_recipient_national_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.care_recipient
    ADD CONSTRAINT care_recipient_national_id_key UNIQUE (national_id);


--
-- TOC entry 4883 (class 2606 OID 33447)
-- Name: care_recipient care_recipient_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.care_recipient
    ADD CONSTRAINT care_recipient_pkey PRIMARY KEY (id);


--
-- TOC entry 4885 (class 2606 OID 33455)
-- Name: care_skill care_skill_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.care_skill
    ADD CONSTRAINT care_skill_pkey PRIMARY KEY (id);


--
-- TOC entry 4887 (class 2606 OID 33463)
-- Name: caregiver caregiver_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caregiver
    ADD CONSTRAINT caregiver_pkey PRIMARY KEY (id);


--
-- TOC entry 4889 (class 2606 OID 33478)
-- Name: home_visit home_visit_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.home_visit
    ADD CONSTRAINT home_visit_pkey PRIMARY KEY (id);


--
-- TOC entry 4891 (class 2606 OID 33485)
-- Name: zone zone_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.zone
    ADD CONSTRAINT zone_pkey PRIMARY KEY (id);


--
-- TOC entry 4897 (class 2606 OID 33506)
-- Name: home_visit fk4e1mys8ebj1i31jtvqtbm3kxs; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.home_visit
    ADD CONSTRAINT fk4e1mys8ebj1i31jtvqtbm3kxs FOREIGN KEY (caregiver_id) REFERENCES public.caregiver(id);


--
-- TOC entry 4895 (class 2606 OID 33491)
-- Name: caregiver_care_skill fk7d8tnpl99m8nb4i7fdr6536sv; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caregiver_care_skill
    ADD CONSTRAINT fk7d8tnpl99m8nb4i7fdr6536sv FOREIGN KEY (care_skill_id) REFERENCES public.care_skill(id);


--
-- TOC entry 4896 (class 2606 OID 33496)
-- Name: caregiver_care_skill fkdnj8ocacnvt8takd8glg02fao; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caregiver_care_skill
    ADD CONSTRAINT fkdnj8ocacnvt8takd8glg02fao FOREIGN KEY (caregiver_id) REFERENCES public.caregiver(id);


--
-- TOC entry 4894 (class 2606 OID 33486)
-- Name: caregiver fki2972pl2nyf5pswmdjgbubal4; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caregiver
    ADD CONSTRAINT fki2972pl2nyf5pswmdjgbubal4 FOREIGN KEY (zone_id) REFERENCES public.zone(id);


--
-- TOC entry 4898 (class 2606 OID 33501)
-- Name: home_visit fkitoao5mm1rnh64r2fg2njs8g1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.home_visit
    ADD CONSTRAINT fkitoao5mm1rnh64r2fg2njs8g1 FOREIGN KEY (care_recipient_id) REFERENCES public.care_recipient(id);


--
-- TOC entry 4899 (class 2606 OID 33520)
-- Name: care_note fkmxsfgk9024e1vadly3xwdvona; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.care_note
    ADD CONSTRAINT fkmxsfgk9024e1vadly3xwdvona FOREIGN KEY (home_visit_id) REFERENCES public.home_visit(id);


-- Completed on 2026-12-13 12:52:58

--
-- PostgreSQL database dump complete
--

\unrestrict 6BjJjCRn2lcGqLejWd0EOIxOK4xsfpDzer5BsB9Q9FwhOTlgkdzfN8c3PWN6RVn

