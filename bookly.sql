--
-- PostgreSQL database dump
--

\restrict hvv9cgWt9bMfptigKj6kb4edbh5qFgmyM98nHg3wk1hsCpKiEdWbbbOYlsSK0pK

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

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
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_logs (
    id bigint NOT NULL,
    user_id bigint,
    action character varying(100) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.activity_logs ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.activity_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: announcements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.announcements (
    id bigint NOT NULL,
    title character varying(200) NOT NULL,
    content text NOT NULL,
    created_by bigint,
    is_published boolean DEFAULT false,
    published_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: announcements_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.announcements ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.announcements_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: books; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.books (
    id bigint NOT NULL,
    title character varying(200) NOT NULL,
    author character varying(150) NOT NULL,
    publisher character varying(150),
    publication_year integer,
    isbn character varying(30),
    category_id bigint,
    total_stock integer DEFAULT 0 NOT NULL,
    available_stock integer DEFAULT 0 NOT NULL,
    shelf_location character varying(50),
    description text,
    cover_url text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT books_stock_check CHECK (((total_stock >= 0) AND (available_stock >= 0) AND (available_stock <= total_stock)))
);


--
-- Name: books_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.books ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.books_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id bigint NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.categories ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: loan_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.loan_items (
    id bigint NOT NULL,
    loan_id bigint NOT NULL,
    book_id bigint NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    returned_quantity integer DEFAULT 0 NOT NULL,
    return_condition character varying(20),
    returned_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT loan_items_condition_check CHECK (((return_condition IS NULL) OR ((return_condition)::text = ANY ((ARRAY['good'::character varying, 'damaged'::character varying, 'lost'::character varying])::text[])))),
    CONSTRAINT loan_items_quantity_check CHECK (((quantity > 0) AND (returned_quantity >= 0) AND (returned_quantity <= quantity)))
);


--
-- Name: loan_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.loan_items ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.loan_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: loan_returns; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.loan_returns (
    id bigint NOT NULL,
    loan_item_id bigint NOT NULL,
    quantity integer NOT NULL,
    return_condition character varying(20) NOT NULL,
    processed_by bigint,
    returned_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT loan_returns_quantity_check CHECK ((quantity > 0)),
    CONSTRAINT loan_returns_return_condition_check CHECK (((return_condition)::text = ANY ((ARRAY['good'::character varying, 'damaged'::character varying, 'lost'::character varying])::text[])))
);


--
-- Name: loan_returns_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.loan_returns ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.loan_returns_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: loans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.loans (
    id bigint NOT NULL,
    loan_code character varying(30) NOT NULL,
    user_id bigint NOT NULL,
    processed_by bigint,
    loan_date date,
    due_date date,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT loans_date_check CHECK (((due_date IS NULL) OR (loan_date IS NULL) OR (due_date >= loan_date))),
    CONSTRAINT loans_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'borrowed'::character varying, 'returned'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- Name: loans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.loans ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.loans_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    type character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    link character varying(500),
    reference_type character varying(50),
    reference_id bigint,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: staff; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff (
    id bigint NOT NULL,
    full_name character varying(150) NOT NULL,
    "position" character varying(100),
    phone character varying(20),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: staff_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.staff ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.staff_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: staff_schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff_schedules (
    id bigint NOT NULL,
    staff_id bigint NOT NULL,
    schedule_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    status character varying(20) DEFAULT 'scheduled'::character varying NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT staff_schedule_status_check CHECK (((status)::text = ANY ((ARRAY['scheduled'::character varying, 'absent'::character varying, 'replaced'::character varying, 'completed'::character varying])::text[]))),
    CONSTRAINT staff_schedule_time_check CHECK ((end_time > start_time))
);


--
-- Name: staff_schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.staff_schedules ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.staff_schedules_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    full_name character varying(150) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash text NOT NULL,
    role character varying(20) DEFAULT 'member'::character varying NOT NULL,
    student_number character varying(30),
    class_name character varying(50),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    profile_photo text,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'member'::character varying])::text[])))
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.users ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.activity_logs (id, user_id, action, description, created_at) FROM stdin;
1	2	LOGIN	Master Library berhasil login ke Bookly.	2026-12-14 16:40:51.059308
2	15	REGISTER	abdillah berhasil mendaftar sebagai anggota Bookly.	2026-12-14 16:42:50.574449
3	2	LOGIN	Master Library berhasil login ke Bookly.	2026-12-15 07:00:43.357123
\.


--
-- Data for Name: announcements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.announcements (id, title, content, created_by, is_published, published_at, created_at, updated_at) FROM stdin;
3	Koleksi Novel terbaru	Perpustakaan SMA Babussalam sudah menambahkan koleksi novel baru ke perpustakaan, satu diantarannya adalah Seporsi mie ayam sebelum mati	2	t	2026-12-13 11:31:01.999	2026-12-13 11:31:02.000691	2026-12-13 11:31:02.000691
\.


--
-- Data for Name: books; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.books (id, title, author, publisher, publication_year, isbn, category_id, total_stock, available_stock, shelf_location, description, cover_url, created_at, updated_at) FROM stdin;
2	Dasar-Dasar Pemrograman	Abdul Kadir	Andi Publisher	2024	9786020000001	1	4	2	A-01	Buku pengantar dasar pemrograman komputer.	\N	2026-12-11 14:13:16.77531	2026-12-14 13:28:37.513024
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categories (id, name, description, created_at) FROM stdin;
1	Matematika	Buku pelajaran matematika	2026-12-11 11:49:03.882212
\.


--
-- Data for Name: loan_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.loan_items (id, loan_id, book_id, quantity, returned_quantity, return_condition, returned_at, created_at) FROM stdin;
1	1	2	1	1	good	2026-12-11 14:19:07.898743	2026-12-11 14:13:57.852497
2	2	2	1	1	good	2026-12-11 23:19:59.842734	2026-12-11 23:15:51.539097
3	3	2	1	1	good	2026-12-11 23:25:38.370234	2026-12-11 23:22:11.054888
4	4	2	1	1	damaged	2026-12-12 09:17:49.402135	2026-12-12 09:15:17.526623
5	5	2	1	1	lost	2026-12-12 09:22:02.39552	2026-12-12 09:19:30.07237
6	6	2	1	1	good	2026-12-12 09:31:28.72738	2026-12-12 09:26:22.011206
7	7	2	1	1	good	2026-12-12 16:32:28.926306	2026-12-12 16:21:37.968667
8	8	2	1	1	damaged	2026-12-12 16:41:12.92195	2026-12-12 16:39:20.059352
10	10	2	1	0	\N	\N	2026-12-13 11:58:04.716003
9	9	2	1	1	good	2026-12-13 22:12:47.284919	2026-12-13 10:39:35.461129
11	12	2	1	1	good	2026-12-14 13:28:37.513024	2026-12-14 13:25:00.065285
\.


--
-- Data for Name: loan_returns; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.loan_returns (id, loan_item_id, quantity, return_condition, processed_by, returned_at) FROM stdin;
1	9	1	good	2	2026-12-13 22:12:47.284919
2	11	1	good	2	2026-12-14 13:28:37.513024
\.


--
-- Data for Name: loans; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.loans (id, loan_code, user_id, processed_by, loan_date, due_date, status, notes, created_at, updated_at) FROM stdin;
1	BL-1796973237853-C10911	1	2	2026-12-11	2026-12-18	returned	Peminjaman untuk keperluan belajar	2026-12-11 14:13:57.852497	2026-12-11 14:19:07.898743
2	BL-1797005751540-E2A5E6	1	2	2026-12-11	2026-12-18	returned	Audit integrasi Books dan Loans	2026-12-11 23:15:51.539097	2026-12-11 23:19:59.842734
3	BL-1797006131055-E6D624	1	2	2026-12-11	2026-12-18	returned	Audit perlindungan stok Bookly	2026-12-11 23:22:11.054888	2026-12-11 23:25:38.370234
4	BL-1797041717530-72E4AB	1	2	2026-12-12	2026-12-19	returned	Pengujian pengembalian buku rusak	2026-12-12 09:15:17.526623	2026-12-12 09:17:49.402135
5	BL-1797041970070-DEFC14	1	2	2026-12-12	2026-12-20	returned	Pengujian pengembalian buku hilang	2026-12-12 09:19:30.07237	2026-12-12 09:22:02.39552
6	BL-1797042382012-60783B	1	2	2026-12-12	2026-12-21	returned	Audit validasi quantity pengembalian	2026-12-12 09:26:22.011206	2026-12-12 09:31:28.72738
7	BL-1797067297969-90EDA3	1	2	2026-12-12	2026-12-15	returned	aku pinjam dulu ya	2026-12-12 16:21:37.968667	2026-12-12 16:32:28.926306
8	BL-1797068360055-015310	1	2	2026-12-12	2026-12-23	returned	aku pinjam dulu	2026-12-12 16:39:20.059352	2026-12-12 16:41:12.92195
10	BL-1797137884716-4C0962	9	2	\N	\N	approved	\N	2026-12-13 11:58:04.716003	2026-12-13 21:43:09.885058
9	BL-1797133175461-CCD9CB	9	2	2026-12-13	2026-12-15	returned	minjem dulu	2026-12-13 10:39:35.461129	2026-12-13 22:12:47.284919
12	BL-1797229500066-FB4545	9	2	2026-12-14	2026-12-16	returned	\N	2026-12-14 13:25:00.065285	2026-12-14 13:28:37.513024
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, type, title, message, link, reference_type, reference_id, is_read, created_at) FROM stdin;
2	3	security_test	Pengujian Keamanan	Notifikasi khusus untuk pengujian kepemilikan.	/anggota	security_test	999	f	2026-12-13 16:41:16.472133
10	9	loan_returned	Pengembalian Buku Selesai	Seluruh buku pada peminjaman dengan kode BL-1797229500066-FB4545 telah berhasil dikembalikan.	/anggota/peminjaman	loan	12	t	2026-12-14 13:28:37.513024
9	9	loan_borrowed	Buku Telah Diserahkan	Buku untuk peminjaman dengan kode BL-1797229500066-FB4545 telah diserahkan. Silakan perhatikan tanggal pengembaliannya: Wed Dec 16 2026 00:00:00 GMT+0700 (Western Indonesia Time).	/anggota/peminjaman	loan	12	t	2026-12-14 13:28:28.969137
8	9	loan_approved	Peminjaman Disetujui	Pengajuan peminjaman dengan kode BL-1797229500066-FB4545 telah disetujui. Silakan menunggu proses penyerahan buku.	/anggota/peminjaman	loan	12	t	2026-12-14 13:27:33.362074
7	9	loan_submitted	Pengajuan Peminjaman Berhasil	Pengajuan peminjaman dengan kode BL-1797229500066-FB4545 berhasil dikirim dan sedang menunggu persetujuan admin.	/anggota/peminjaman	loan	12	t	2026-12-14 13:25:00.065285
6	9	loan_returned	Pengembalian Buku Selesai	Seluruh buku pada peminjaman dengan kode BL-1797133175461-CCD9CB telah berhasil dikembalikan.	/anggota/peminjaman	loan	9	t	2026-12-13 22:12:47.284919
5	9	loan_approved	Peminjaman Disetujui	Pengajuan peminjaman dengan kode BL-1797137884716-4C0962 telah disetujui. Silakan menunggu proses penyerahan buku.	/anggota/peminjaman	loan	10	t	2026-12-13 21:43:09.885058
\.


--
-- Data for Name: staff; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.staff (id, full_name, "position", phone, is_active, created_at) FROM stdin;
3	naza suhaila	pustakawan	089637118958	t	2026-12-13 11:03:19.905265
2	Siti Aminah	Petugas Perpustakaan	081234567891	f	2026-12-11 14:36:14.315383
1	Ahmad Fauzi	Kepala Perpustakaan	081298765432	t	2026-12-11 14:31:21.116379
4	naza suhaila	pustakawan	\N	t	2026-12-14 13:11:24.261864
\.


--
-- Data for Name: staff_schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.staff_schedules (id, staff_id, schedule_date, start_time, end_time, status, notes, created_at) FROM stdin;
2	2	2026-12-15	08:00:00	10:00:00	scheduled	Jadwal pagi	2026-12-12 14:58:14.69897
3	2	2026-12-15	10:00:00	12:00:00	scheduled	Jadwal siang	2026-12-12 14:58:58.815394
4	3	2026-12-14	08:00:00	16:00:00	scheduled	\N	2026-12-14 13:11:32.833435
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, full_name, email, password_hash, role, student_number, class_name, is_active, created_at, updated_at, profile_photo) FROM stdin;
1	Henes Test	henes.updated@example.com	$2b$12$InsPJT1YA3BpTHWVPN4WMeY2NAfld7UnTuBcDMgm2N4dRo8s865me	member	2026001	XII IPA 1	t	2026-12-11 11:09:45.236577	2026-12-11 23:10:38.862163	\N
3	Budi Santoso	budi.updated@example.com	$2b$12$qpUvcLko9p3SzZUJcQqNL.j0vy9uHH8OEl00xvnG6lR2NCX0shaz6	member	2026003	XII IPA 2	t	2026-12-11 22:19:58.740084	2026-12-13 07:01:15.930241	\N
10	adi	adi@gmail.com	$2b$12$uBo75V9jx3qofDTsW7ClVeFvoVIjuZz5ukXUwrTXMG2zwzlJNSLC2	member	23250001	Xll A	t	2026-12-13 22:28:15.57443	2026-12-13 22:28:15.57443	\N
13	ADI	adi1@gmail.com	$2b$12$Mfb7ZkHDJYYzYeQ.YKXJLuvTUNAx.sWchx4fZex63ThVp8BzMlYR2	member	23240001	Xll A	t	2026-12-13 22:43:29.822348	2026-12-13 22:43:29.822348	\N
2	Master Library	admin@bookly.com	$2b$12$kLa6Arf9cRC0CqtB/wM41uVIYmei05.m2T/t958mKAFMsIAOqS9mq	admin	\N	\N	t	2026-12-11 11:45:57.82086	2026-12-14 14:28:05.61308	/uploads/profiles/62335463-8a1f-4e74-aebd-4ba50601b957.jpg
9	satria wijaksana	satria@gmail.com	$2b$12$B86/mMIVf3HPzxJd3wROae/MLxx070NDT6neBmarIjWL2GwSTM2qG	member	25250009	Xll A	t	2026-12-13 07:00:08.501433	2026-12-14 14:45:57.010395	\N
15	abdillah	abdil@gmail.com	$2b$12$eqlqkLFzLoL/HfLbfz5Zp.myw7skWGikU3LHtyDi8SpK3FM9P5Vs6	member	22250001	Xll A	t	2026-12-14 16:42:50.56311	2026-12-14 16:42:50.56311	\N
\.


--
-- Name: activity_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.activity_logs_id_seq', 3, true);


--
-- Name: announcements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.announcements_id_seq', 3, true);


--
-- Name: books_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.books_id_seq', 3, true);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_id_seq', 2, true);


--
-- Name: loan_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.loan_items_id_seq', 11, true);


--
-- Name: loan_returns_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.loan_returns_id_seq', 2, true);


--
-- Name: loans_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.loans_id_seq', 12, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 10, true);


--
-- Name: staff_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.staff_id_seq', 4, true);


--
-- Name: staff_schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.staff_schedules_id_seq', 4, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 15, true);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: books books_isbn_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_isbn_key UNIQUE (isbn);


--
-- Name: books books_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_pkey PRIMARY KEY (id);


--
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: loan_items loan_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_items
    ADD CONSTRAINT loan_items_pkey PRIMARY KEY (id);


--
-- Name: loan_returns loan_returns_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_returns
    ADD CONSTRAINT loan_returns_pkey PRIMARY KEY (id);


--
-- Name: loans loans_loan_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_loan_code_key UNIQUE (loan_code);


--
-- Name: loans loans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: staff staff_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_pkey PRIMARY KEY (id);


--
-- Name: staff_schedules staff_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_schedules
    ADD CONSTRAINT staff_schedules_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_student_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_student_number_key UNIQUE (student_number);


--
-- Name: idx_announcements_published; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_announcements_published ON public.announcements USING btree (is_published, published_at);


--
-- Name: idx_books_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_books_category ON public.books USING btree (category_id);


--
-- Name: idx_books_title; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_books_title ON public.books USING btree (title);


--
-- Name: idx_loan_items_book; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loan_items_book ON public.loan_items USING btree (book_id);


--
-- Name: idx_loan_items_loan; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loan_items_loan ON public.loan_items USING btree (loan_id);


--
-- Name: idx_loan_returns_loan_item; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loan_returns_loan_item ON public.loan_returns USING btree (loan_item_id);


--
-- Name: idx_loan_returns_returned_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loan_returns_returned_at ON public.loan_returns USING btree (returned_at);


--
-- Name: idx_loans_due_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loans_due_date ON public.loans USING btree (due_date);


--
-- Name: idx_loans_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loans_status ON public.loans USING btree (status);


--
-- Name: idx_loans_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_loans_user ON public.loans USING btree (user_id);


--
-- Name: idx_notifications_reference_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_notifications_reference_unique ON public.notifications USING btree (user_id, type, reference_type, reference_id) WHERE ((reference_type IS NOT NULL) AND (reference_id IS NOT NULL));


--
-- Name: idx_notifications_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user_created ON public.notifications USING btree (user_id, created_at DESC);


--
-- Name: idx_notifications_user_unread; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user_unread ON public.notifications USING btree (user_id, is_read) WHERE (is_read = false);


--
-- Name: idx_staff_schedules_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_staff_schedules_date ON public.staff_schedules USING btree (schedule_date);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: activity_logs activity_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: announcements announcements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: books books_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: loan_returns fk_loan_returns_loan_item; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_returns
    ADD CONSTRAINT fk_loan_returns_loan_item FOREIGN KEY (loan_item_id) REFERENCES public.loan_items(id) ON DELETE CASCADE;


--
-- Name: loan_returns fk_loan_returns_processed_by; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_returns
    ADD CONSTRAINT fk_loan_returns_processed_by FOREIGN KEY (processed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: loan_items loan_items_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_items
    ADD CONSTRAINT loan_items_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id);


--
-- Name: loan_items loan_items_loan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_items
    ADD CONSTRAINT loan_items_loan_id_fkey FOREIGN KEY (loan_id) REFERENCES public.loans(id) ON DELETE CASCADE;


--
-- Name: loans loans_processed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_processed_by_fkey FOREIGN KEY (processed_by) REFERENCES public.users(id);


--
-- Name: loans loans_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: staff_schedules staff_schedules_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_schedules
    ADD CONSTRAINT staff_schedules_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id);


--
-- PostgreSQL database dump complete
--

\unrestrict hvv9cgWt9bMfptigKj6kb4edbh5qFgmyM98nHg3wk1hsCpKiEdWbbbOYlsSK0pK

