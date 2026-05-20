-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: localhost:3306
-- Tiempo de generación: 24-03-2026 a las 12:55:25
-- Versión del servidor: 10.5.29-MariaDB
-- Versión de PHP: 8.4.17

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `responsivas`
--

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `activos_fijos`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `activos_fijos` (
`id` bigint(20)
,`equipo` text
,`marca` text
,`modelo` text
,`no_economico` varchar(50)
,`ns` text
,`tag` text
,`url_factura` text
,`foto` text
,`empresa_pertenece` text
,`centro_coste` text
,`documento_baja` text
,`status` varchar(20)
,`fecha_asignacion` varchar(10)
,`fecha_devolucion` varchar(10)
,`responsiva` text
,`ubicacion` text
,`empleado_id` varchar(11)
,`nombre` mediumtext
,`departamento` text
,`motivo` text
,`id_empleado` bigint(20)
,`fecha_registro` varchar(10)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `activos_fijos_2`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `activos_fijos_2` (
`id` bigint(20)
,`equipo` text
,`marca` text
,`modelo` text
,`no_economico` varchar(50)
,`ns` text
,`tag` text
,`url_factura` text
,`foto` text
,`empresa_pertenece` text
,`centro_coste` text
,`documento_baja` text
,`status` varchar(20)
,`fecha_asignacion` varchar(10)
,`fecha_devolucion` varchar(10)
,`responsiva` text
,`ubicacion` text
,`empleado_id` varchar(11)
,`nombre` mediumtext
,`departamento` text
,`motivo` text
,`id_empleado` bigint(20)
,`fecha_registro` varchar(10)
);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `asignaciones`
--

CREATE TABLE `asignaciones` (
  `id` bigint(20) NOT NULL,
  `usuario_id` bigint(20) NOT NULL,
  `equipo_id` bigint(20) NOT NULL,
  `fecha_asignacion` timestamp NOT NULL DEFAULT current_timestamp(),
  `fecha_devolucion` timestamp NULL DEFAULT NULL,
  `ubicacion` text NOT NULL,
  `responsiva` text DEFAULT NULL,
  `estado` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=ucs2 COLLATE=ucs2_spanish2_ci;

--
-- Volcado de datos para la tabla `asignaciones`
--

INSERT INTO `asignaciones` (`id`, `usuario_id`, `equipo_id`, `fecha_asignacion`, `fecha_devolucion`, `ubicacion`, `responsiva`, `estado`) VALUES
(13, 8, 6, '2023-08-28 06:00:00', NULL, 'Corporativo', '/responsiva/files/judithcano/responsivas/brnb42200d75c06087985_2025-03-31_210618.pdf', 'asignado'),
(14, 79, 10, '2023-05-23 06:00:00', NULL, 'Corporativo', '/responsiva/files/maria-de-lourdessandoval/responsivas/brnb42200d75c06087986_2025-03-31_210743.pdf', 'asignado'),
(15, 110, 41, '2023-05-23 06:00:00', '2025-11-25 17:02:52', 'Corporativo', '/responsiva/files/paulina-edithbravo/responsivas/brnb42200d75c06087987_2025-03-31_210842.pdf', 'cambio'),
(16, 82, 13, '2023-04-19 06:00:00', '2025-05-05 18:25:36', 'Corporativo', '/responsiva/files/gabrielaalvarez/responsivas/brnb42200d75c06087988_2025-03-31_211037.pdf', 'cambio'),
(17, 85, 16, '2023-04-19 06:00:00', NULL, 'Corporativo', '/responsiva/files/salvadorcuevas/responsivas/brnb42200d75c06087989_2025-03-31_211205.pdf', 'asignado'),
(18, 107, 38, '2024-02-06 06:00:00', '2025-05-05 19:44:58', 'Corporativo', '/responsiva/files/erika-joshelinearevalos/responsivas/brnb42200d75c06087990_2025-03-31_211338.pdf', 'cambio'),
(20, 102, 33, '2024-07-01 06:00:00', '2025-06-09 21:22:49', 'Corporativo', '/responsiva/files/katia-paulinaleon/responsivas/brnb42200d75c06087993_2025-03-31_212129.pdf', 'cambio'),
(21, 11, 9, '2024-07-12 06:00:00', NULL, 'Corporativo', '/responsiva/files/isabel-guadalupezamora/responsivas/brnb42200d75c06087994_2025-03-31_212541.pdf', 'asignado'),
(22, 93, 24, '2023-12-01 06:00:00', '2025-06-30 20:11:17', 'Corporativo', '/responsiva/files/ana-liliacortez/responsivas/brnb42200d75c06087995_2025-03-31_212811.pdf', 'cambio'),
(23, 101, 32, '2023-12-18 06:00:00', '2025-05-05 18:25:01', 'Corporativo', '/responsiva/files/alexandramontanez/responsivas/brnb42200d75c06087996_2025-03-31_212857.pdf', 'recepcion'),
(24, 94, 25, '2024-12-03 06:00:00', '2025-11-07 23:17:45', 'Corporativo', '/responsiva/files/emmanuelvillanueva/responsivas/brnb42200d75c06087997_2025-03-31_213010.pdf', 'recepcion'),
(25, 108, 39, '2024-12-02 06:00:00', NULL, 'Corporativo', '/responsiva/files/jose-alejandrofigueroa/responsivas/brnb42200d75c06087998_2025-03-31_213130.pdf', 'asignado'),
(26, 106, 37, '2024-12-02 06:00:00', '2025-07-31 16:13:51', 'Corporativo', '/responsiva/files/luis-albertofernandez/responsivas/brnb42200d75c06087999_2025-03-31_220409.pdf', 'cambio'),
(27, 80, 11, '2024-07-17 06:00:00', NULL, 'Corporativo', '/responsiva/files/pablocruz/responsivas/brnb42200d75c06088000_2025-03-31_220548.pdf', 'asignado'),
(28, 89, 20, '2023-10-09 06:00:00', NULL, 'Corpoprativo', '/responsiva/files/janettmedina/responsivas/brnb42200d75c06088001_2025-03-31_220703.pdf', 'asignado'),
(29, 105, 36, '2024-09-11 06:00:00', NULL, 'Corporativo', '/responsiva/files/carlos-albertoinfante/responsivas/brnb42200d75c06088002_2025-03-31_220850.pdf', 'asignado'),
(30, 86, 17, '2023-11-10 06:00:00', NULL, 'Corporativo', '/responsiva/files/mariela-margaritaverduzco/responsivas/brnb42200d75c06088003_2025-03-31_221149.pdf', 'asignado'),
(31, 9, 7, '2024-11-24 06:00:00', NULL, 'Corporativo', '/responsiva/files/luis-ngelortega/responsivas/brnb42200d75c06088005_2025-03-31_221502.pdf', 'asignado'),
(32, 92, 23, '2023-11-16 06:00:00', '2025-04-09 18:24:33', 'Corporativo', '/responsiva/files/lydiallamas/responsivas/brnb42200d75c06088006_2025-03-31_221820.pdf', 'recuperar'),
(33, 7, 5, '2024-11-14 06:00:00', NULL, 'Corporativo', '/responsiva/files/jesus-ericlopez/responsivas/brnb42200d75c06088007_2025-03-31_221914.pdf', 'asignado'),
(34, 5, 3, '2024-11-14 06:00:00', NULL, 'Corporativo', '/responsiva/files/carmen-dolorescervantes/responsivas/brnb42200d75c06088008_2025-03-31_222010.pdf', 'asignado'),
(35, 4, 2, '2024-07-11 06:00:00', NULL, 'Corporativo', '/responsiva/files/mariselaandrade/responsivas/brnb42200d75c06088009_2025-03-31_222131.pdf', 'asignado'),
(36, 3, 1, '2023-12-01 06:00:00', '2025-11-25 16:07:19', 'Corporativo', '/responsiva/files/yessica-elenaayala/responsivas/brnb42200d75c06088010_2025-03-31_222223.pdf', 'cambio'),
(37, 99, 30, '2023-11-09 06:00:00', NULL, 'Corporativo', '/responsiva/files/cindy-adrianapalomera/responsivas/brnb42200d75c06088004_2025-03-31_222452.pdf', 'asignado'),
(38, 111, 42, '2024-08-14 06:00:00', '2025-04-29 15:12:34', 'Nominas', '/responsiva/files/laura-elenazarco/responsivas/brnb42200d75c06088013_2025-03-31_222814.pdf', 'cambio'),
(39, 112, 43, '2025-04-01 06:00:00', '2025-08-18 18:22:43', 'Nominas', '/responsiva/files/cesar-alejandromorales/responsivas/brnb42200d75c06088347_2025-04-01_222744.pdf', 'cambio'),
(40, 113, 44, '2025-04-01 06:00:00', '2025-07-31 16:14:16', 'Nominas', '/responsiva/files/paulinazavala/responsivas/brnb42200d75c06088346_2025-04-01_224037.pdf', 'cambio'),
(41, 114, 45, '2024-08-14 06:00:00', '2025-07-31 16:31:08', 'Nominas', '/responsiva/files/ana-isabelgonzalez/responsivas/brnb42200d75c06088023_2025-03-31_223402.pdf', 'cambio'),
(42, 115, 46, '2024-08-14 06:00:00', NULL, 'Nominas', '/responsiva/files/esperanzaasencio/responsivas/brnb42200d75c06088022_2025-03-31_223529.pdf', 'asignado'),
(43, 84, 153, '2024-03-20 06:00:00', NULL, 'Corporativo', '/responsiva/files/angelica-mariagonzalez/responsivas/brnb42200d75c06088059_2025-03-31_223555.pdf', 'asignado'),
(44, 116, 48, '2022-11-16 06:00:00', NULL, 'Nominas', '/responsiva/files/veronicalara/responsivas/brnb42200d75c06088030_2025-03-31_223739.pdf', 'asignado'),
(45, 6, 4, '2025-04-01 06:00:00', '2025-05-16 17:26:11', 'Corporativo', '/responsiva/files/laura-giselamolina/responsivas/brnb42200d75c06088409_2025-04-02_212229.pdf', 'cambio'),
(46, 117, 49, '2024-08-16 06:00:00', NULL, 'Nominas', '/responsiva/files/jose-manuelolvera/responsivas/nota-de-remision-word_2025-03-31_224007.pdf', 'asignado'),
(47, 10, 8, '2022-03-29 06:00:00', NULL, 'Corporativo', '/responsiva/files/maria-soledadvillanueva/responsivas/marisol-villanueva-s_2025-05-06_191011.pdf', 'asignado'),
(48, 83, 14, '2025-04-01 06:00:00', '2025-06-02 19:07:29', 'Corporativo', '/responsiva/files/karla-lizetpulido/responsivas/karla-lizet-pulido_2025-04-02_212741.pdf', 'cambio'),
(49, 87, 18, '2025-03-31 06:00:00', NULL, 'Corporativo', '/responsiva/files/luisgarcia/responsivas/brnb42200d75c06087996_2025-03-31_224232.pdf', 'asignado'),
(50, 118, 50, '2023-06-08 06:00:00', NULL, 'Nominas', '/responsiva/files/alfredoavila/responsivas/alfredo-avila-landeros_2025-04-02_211127.pdf', 'asignado'),
(51, 88, 19, '2025-04-01 06:00:00', '2025-07-10 20:06:09', 'Corporativo', '/responsiva/files/mayra-elizabethsepulveda/responsivas/brnb42200d75c06092767_2025-05-06_192806.pdf', 'cambio'),
(52, 119, 51, '2025-04-01 06:00:00', '2026-02-19 15:13:10', 'Nominas', '/responsiva/files/jonathan-urielverduzco/responsivas/brnb42200d75c06088348_2025-04-01_232059.pdf', 'cambio'),
(53, 90, 21, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/monica-paulinarodriguez/responsivas/brnb42200d75c06088408_2025-04-02_212402.pdf', 'asignado'),
(54, 91, 22, '2025-04-01 06:00:00', '2025-05-06 19:18:26', 'Corporativo', '/responsiva/files/mariselaagredano/responsivas/brnb42200d75c06088411_2025-04-02_212619.pdf', 'cambio'),
(55, 120, 52, '2024-08-14 06:00:00', '2025-11-25 17:01:08', 'Nominas', '/responsiva/files/estrellayerena/responsivas/brnb42200d75c06088035_2025-03-31_225816.pdf', 'cambio'),
(56, 95, 26, '2025-04-01 06:00:00', '2025-10-06 14:34:18', 'Corporativo', '/responsiva/files/jorge-alejandrobarrera/responsivas/brnb42200d75c06088412_2025-04-02_212852.pdf', 'recepcion'),
(57, 121, 53, '2023-06-08 06:00:00', '2025-08-18 18:22:52', 'Nominas', '/responsiva/files/cintya-lorenaaguinoga/responsivas/brnb42200d75c06088018_2025-03-31_225926.pdf', 'cambio'),
(58, 96, 27, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/alejandradamian/responsivas/brnb42200d75c06088406_2025-04-02_212144.pdf', 'asignado'),
(59, 122, 54, '2024-08-14 06:00:00', NULL, 'Nominas', '/responsiva/files/miguel-adrianmoctezuma/responsivas/brnb42200d75c06088057_2025-03-31_230034.pdf', 'asignado'),
(60, 97, 28, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/rosa-mariamota/responsivas/brnb42200d75c06092768_2025-05-06_192952.pdf', 'asignado'),
(61, 123, 55, '2021-07-15 05:00:00', NULL, 'Nominas', '/responsiva/files/alondra-guadalupeescamilla/responsivas/alondra-guadalupe-escamilla-desktop0001_2025-04-02_210813.pdf', 'asignado'),
(62, 98, 29, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/rafaelventura/responsivas/brnb42200d75c06088410_2025-04-02_212706.pdf', 'disponible'),
(63, 124, 56, '2024-04-18 06:00:00', NULL, 'Nominas', '/responsiva/files/arnulfohernandez/responsivas/brnb42200d75c06094882_2025-05-13_190312.pdf', 'asignado'),
(64, 100, 31, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/guillerminaoseguera/responsivas/brnb42200d75c06088415_2025-04-02_212938.pdf', 'asignado'),
(65, 125, 57, '2024-08-14 06:00:00', NULL, 'Nominas', '/responsiva/files/dulce-mariaperez/responsivas/brnb42200d75c06088037_2025-03-31_230337.pdf', 'asignado'),
(66, 126, 58, '2023-10-10 06:00:00', '2025-07-31 16:14:55', 'Nominas', '/responsiva/files/yeraniamejia/responsivas/brnb42200d75c06088050_2025-03-31_230657.pdf', 'cambio'),
(67, 127, 59, '2022-11-16 06:00:00', NULL, 'Nominas', '/responsiva/files/elizabethcortes/responsivas/brnb42200d75c06088031_2025-03-31_230832.pdf', 'asignado'),
(68, 104, 35, '2025-04-01 06:00:00', '2025-06-16 15:26:36', 'Corporativo', '/responsiva/files/marco-urielmagana/responsivas/brnb42200d75c06088416_2025-04-02_212914.pdf', 'cambio'),
(69, 128, 61, '2024-08-21 06:00:00', NULL, 'Nominas', '/responsiva/files/hiroshimaviveros/responsivas/brnb42200d75c06088042_2025-03-31_231012.pdf', 'asignado'),
(70, 109, 40, '2025-04-01 06:00:00', '2025-11-25 16:13:10', 'Corporativo', '/responsiva/files/jesus-fernandogaona/responsivas/jesus-fernando-gaona-orozco_2025-04-02_212816.pdf', 'cambio'),
(71, 129, 62, '2024-05-14 06:00:00', NULL, 'Nominas', '/responsiva/files/itzelchavez/responsivas/brnb42200d75c06088055_2025-03-31_231351.pdf', 'asignado'),
(72, 130, 63, '2023-06-08 06:00:00', '2025-07-31 16:18:41', 'Nominas', '/responsiva/files/maria-del-carmenvaldez/responsivas/brnb42200d75c06088040_2025-03-31_231522.pdf', 'cambio'),
(73, 131, 64, '2025-05-06 06:00:00', '2025-11-25 16:09:21', 'Nominas', '/responsiva/files/melissadiaz/responsivas/brnb42200d75c06092754_2025-05-06_184403.pdf', 'cambio'),
(75, 134, 67, '2023-11-22 06:00:00', '2025-12-23 17:44:44', 'Nominas', '/responsiva/files/maricarmenhernandez/responsivas/brnb42200d75c06088047_2025-03-31_231938.pdf', 'cambio'),
(76, 135, 68, '2023-10-10 06:00:00', '2025-08-18 19:13:24', 'Nominas', '/responsiva/files/raquel-olgafajardo/responsivas/brnb42200d75c06088051_2025-03-31_232104.pdf', 'cambio'),
(77, 136, 69, '2023-12-01 06:00:00', '2025-08-18 18:00:58', 'Nominas', '/responsiva/files/sandra-luciavazquez/responsivas/brnb42200d75c06088048_2025-03-31_232245.pdf', 'cambio'),
(78, 137, 70, '2024-02-29 06:00:00', NULL, 'Nominas', '/responsiva/files/jesusramirez/responsivas/brnb42200d75c06088052_2025-03-31_232427.pdf', 'asignado'),
(79, 138, 71, '2024-08-14 06:00:00', '2025-07-31 16:15:12', 'Nominas', '/responsiva/files/oscar-albertosanchez/responsivas/brnb42200d75c06088038_2025-03-31_232545.pdf', 'cambio'),
(80, 152, 85, '2024-04-12 06:00:00', '2025-06-13 17:30:53', 'Casas de altos', '/responsiva/files/ernestocatro/responsivas/brnb42200d75c06088061_2025-03-31_232610.pdf', 'cambio'),
(81, 139, 72, '2024-02-06 06:00:00', NULL, 'Nominas', '/responsiva/files/eduardo-danielzaragoza/responsivas/eduardo-daniel-zaragoza_2025-04-02_210910.pdf', 'asignado'),
(82, 140, 73, '2024-10-03 06:00:00', '2026-02-12 19:08:58', 'Nominas', '/responsiva/files/maria-fernandaramirez/responsivas/brnb42200d75c06088039_2025-03-31_232919.pdf', 'cambio'),
(83, 141, 74, '2025-05-06 06:00:00', NULL, 'Nominas', '/responsiva/files/jesuscuadra/responsivas/brnb42200d75c06092764_2025-05-06_185207.pdf', 'asignado'),
(84, 148, 81, '2024-02-28 06:00:00', NULL, 'Casas de altos', '/responsiva/files/octaviogarcia/responsivas/brnb42200d75c06088066_2025-03-31_233326.pdf', 'asignado'),
(85, 142, 75, '2024-06-24 06:00:00', '2025-07-09 20:02:54', 'Nominas', '/responsiva/files/sandy-maribelromero/responsivas/brnb42200d75c06088043_2025-03-31_233335.pdf', 'cambio'),
(86, 143, 76, '2024-03-14 06:00:00', '2025-11-25 16:11:39', 'Nominas', '/responsiva/files/maria-asuncionmartinez/responsivas/brnb42200d75c06088021_2025-03-31_233549.pdf', 'cambio'),
(87, 157, 91, '2024-06-18 06:00:00', '2025-06-09 21:23:06', 'Casas de altos', '/responsiva/files/martin-alejandroesparza/responsivas/brnb42200d75c06088069_2025-03-31_233632.pdf', 'cambio'),
(88, 144, 77, '2025-01-14 06:00:00', NULL, 'Nominas', '/responsiva/files/claudia-alejandrasoto/responsivas/nota-de-remision-word_2025-03-31_233638.pdf', 'asignado'),
(89, 155, 88, '2024-06-28 06:00:00', NULL, 'Casas de altos', '/responsiva/files/estefanicuevas/responsivas/brnb42200d75c06088071_2025-03-31_233813.pdf', 'asignado'),
(90, 150, 83, '2024-10-03 06:00:00', '2025-06-13 17:30:12', 'Casas de altos', '/responsiva/files/monica-teresitaromero/responsivas/brnb42200d75c06088073_2025-03-31_234010.pdf', 'cambio'),
(91, 158, 92, '2024-07-28 06:00:00', NULL, 'General', '/responsiva/files/miguelbravo/responsivas/brnb42200d75c06088078_2025-03-31_234326.pdf', 'asignado'),
(92, 172, 106, '2025-05-26 00:00:00', NULL, 'Ahualulco', '/responsiva/files/sagrarioflores/responsivas/sagrario_2025-05-28_192609.pdf', 'asignado'),
(93, 145, 78, '2025-05-09 06:00:00', NULL, 'Casas de altos', '/responsiva/files/jorge-luisdiaz/responsivas/brnb42200d75c06094182_2025-05-13_215017.pdf', 'asignado'),
(94, 173, 108, '2025-01-14 06:00:00', NULL, 'Ahualulco', '/responsiva/files/ricardo-jesusbanuelos/responsivas/nota-de-remision-word_2025-03-31_234618.pdf', 'asignado'),
(95, 147, 80, '2025-05-09 06:00:00', NULL, 'Casas de altos', '/responsiva/files/maria-socorroromero/responsivas/brnb42200d75c06094175_2025-05-13_205604.pdf', 'asignado'),
(96, 149, 82, '2025-03-31 06:00:00', '2025-05-05 19:46:12', 'Casas del altos', '/responsiva/files/alondra-yanetvalencia/responsivas/brnb42200d75c06087989_2025-03-31_234708.pdf', 'cambio'),
(97, 174, 110, '2025-01-14 06:00:00', '2025-05-26 19:57:51', 'Ahualulco', '/responsiva/files/maria-patriciabanuelos/responsivas/nota-de-remision-word_2025-03-31_234708.pdf', 'cambio'),
(98, 175, 111, '2025-01-14 06:00:00', '2025-04-16 20:57:10', 'Atemajac', '/responsiva/files/saraiespiritu/responsivas/nota-de-remision-word_2025-03-31_234828.pdf', 'cambio'),
(99, 151, 84, '2025-03-31 06:00:00', '2025-05-13 20:56:54', 'Casas de altos', '/responsiva/files/yaneth-cristinaruiz/responsivas/brnb42200d75c06087989_2025-03-31_234936.pdf', 'cambio'),
(100, 176, 115, '2025-01-14 06:00:00', '2025-05-16 20:37:10', 'Atemajac', '/responsiva/files/maria-ritasolorzano/responsivas/nota-de-remision-word_2025-03-31_235001.pdf', 'cambio'),
(101, 153, 86, '2025-05-09 06:00:00', NULL, 'Casas del altos', '/responsiva/files/sergio-humbertocastellanos/responsivas/brnb42200d75c06094180_2025-05-13_205347.pdf', 'asignado'),
(102, 177, 117, '2025-01-14 06:00:00', '2025-06-02 19:20:49', 'Atemajac', '/responsiva/files/abrahamgarcia/responsivas/nota-de-remision-word_2025-03-31_235041.pdf', 'cambio'),
(103, 154, 87, '2025-03-31 06:00:00', '2025-11-25 16:09:03', 'Casas del altos', '/responsiva/files/miguel-eduardoalfaro/responsivas/brnb42200d75c06087989_2025-03-31_235107.pdf', 'cambio'),
(104, 178, 120, '2024-08-26 06:00:00', NULL, 'Lugar agrícola', '/responsiva/files/miriamcruz/responsivas/brnb42200d75c06094883_2025-05-13_190404.pdf', 'asignado'),
(105, 156, 89, '2025-05-09 06:00:00', '2025-11-25 16:35:27', 'Casas de altos', '/responsiva/files/germanubaldo/responsivas/brnb42200d75c06094181_2025-05-13_214943.pdf', 'cambio'),
(106, 179, 121, '2025-05-16 00:00:00', NULL, 'Lugar agricola', '/responsiva/files/ana-giselagarcia/responsivas/brnb42200d75c06095897_2025-05-16_220735.pdf', 'asignado'),
(107, 159, 93, '2025-05-09 06:00:00', '2025-07-16 22:40:41', 'Casas del altos', '/responsiva/files/luis-jaimesalas/responsivas/brnb42200d75c06094177_2025-05-13_205256.pdf', 'recepcion'),
(108, 160, 94, '2025-05-09 06:00:00', NULL, 'Romero', '/responsiva/files/jonathan-ivanruiz/responsivas/brnb42200d75c06094183_2025-05-13_215112.pdf', 'asignado'),
(109, 161, 95, '2025-05-09 06:00:00', '2025-12-22 22:34:12', 'Romero', '/responsiva/files/jazmingaribay/responsivas/brnb42200d75c06095379_2025-05-13_222558.pdf', 'cambio'),
(110, 162, 96, '2025-03-31 06:00:00', '2025-05-16 17:13:52', 'Romero', '/responsiva/files/ceciliarodriguez/responsivas/brnb42200d75c06087989_2025-03-31_235538.pdf', 'cambio'),
(111, 163, 97, '2025-03-31 06:00:00', NULL, 'Romero', '/responsiva/files/edgar-arturosaavedra/responsivas/brnb42200d75c06087988_2025-03-31_235615.pdf', 'asignado'),
(112, 164, 98, '2025-03-31 06:00:00', '2025-08-28 17:25:13', 'Ojo de agua', '/responsiva/files/michel-alejandrogonzalez/responsivas/brnb42200d75c06087990_2025-03-31_235744.pdf', 'cambio'),
(113, 165, 99, '2025-03-31 06:00:00', '2025-07-16 22:39:48', 'Ojo de agua', '/responsiva/files/miguel-angelramirez/responsivas/brnb42200d75c06087989_2025-03-31_235818.pdf', 'cambio'),
(114, 166, 100, '2025-03-31 06:00:00', '2025-05-09 22:53:14', 'Zapote', '/responsiva/files/elva-abigailortiz/responsivas/brnb42200d75c06087994_2025-03-31_235858.pdf', 'cambio'),
(115, 168, 102, '2025-03-31 06:00:00', '2025-05-22 19:15:21', 'Potrero', '/responsiva/files/alejandrazavala/responsivas/brnb42200d75c06087991_2025-04-01_000015.pdf', 'cambio'),
(116, 171, 103, '2025-03-10 06:00:00', NULL, 'Potrero', '/responsiva/files/estephanyfuentes/responsivas/brnb42200d75c06094880_2025-05-13_190124.pdf', 'asignado'),
(117, 170, 105, '2025-03-31 06:00:00', '2025-05-09 22:55:43', 'La loma', '/responsiva/files/luis-fernandopacheco/responsivas/brnb42200d75c06087998_2025-04-01_000148.pdf', 'cambio'),
(118, 180, 113, '2025-05-16 00:00:00', NULL, 'Atemajac', '/responsiva/files/luis-andreslopez/responsivas/brnb42200d75c06097824_2025-05-27_182215.pdf', 'asignado'),
(119, 181, 119, '2025-05-16 00:00:00', NULL, 'Atemajac', '/responsiva/files/antonia-anaimares/responsivas/brnb42200d75c06097819_2025-05-27_183429.pdf', 'asignado'),
(120, 182, 112, '2024-03-19 06:00:00', NULL, 'Atemajac', '/responsiva/files/dayanavargas/responsivas/brnb42200d75c06094888_2025-05-13_190734.pdf', 'asignado'),
(121, 183, 118, '2024-04-08 06:00:00', '2025-05-16 21:03:05', 'Atemajac', '/responsiva/files/ana-cristinaguzman/responsivas/brnb42200d75c06094889_2025-05-13_190904.pdf', 'cambio'),
(122, 185, 109, '2025-05-26 00:00:00', NULL, 'Ahualulco', '/responsiva/files/lucerohernandez/responsivas/lucero_2025-05-28_192714.pdf', 'asignado'),
(123, 81, 12, '2023-03-28 06:00:00', NULL, 'Corporativo', '/responsiva/files/maria-inesreyes/responsivas/maria-ines-reyes_2025-05-06_192618.pdf', 'asignado'),
(124, 187, 155, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/rafelventura/responsivas/brnb42200d75c06088410_2025-04-08_232249.pdf', 'asignado'),
(125, 92, 154, '2025-04-09 06:00:00', NULL, 'CORPORATIVO', '/responsiva/files/lydiallamas/responsivas/acb647c6-366a-7f40-9513-374932208212_2025-04-09_182546.pdf', 'asignado'),
(126, 103, 34, '2025-03-01 06:00:00', NULL, 'CORPORATIVO', '/responsiva/files/analiamendez/responsivas/brnb42200d75c06088407_2025-04-09_183109.pdf', 'asignado'),
(127, 167, 101, '2025-04-09 06:00:00', NULL, 'ZAPOTE', '/responsiva/files/alma-liliamateo/responsivas/carmen-cervantes-desktop0001_2025-04-09_183415.pdf', 'asignado'),
(128, 133, 66, '2022-11-16 06:00:00', NULL, 'NOMINAS', '/responsiva/files/sergio-antonioleon/responsivas/brnb42200d75c06088026_2025-04-09_184852.pdf', 'asignado'),
(132, 184, 111, '2025-04-01 06:00:00', '2025-05-16 19:13:07', 'Atemajac', '/responsiva/files/ivonlopez/responsivas/0a22d415-7cd7-4e31-833f-80281694a8521000000000xx0_2025-04-16_205757.pdf', 'cambio'),
(133, 189, 42, '2025-04-29 06:00:00', '2025-10-14 14:55:50', 'Nominas', '/responsiva/files/aurora-guadalupehernandez/responsivas/brnb42200d75c06092471_2025-04-29_151339.pdf', 'cambio'),
(134, 82, 32, '2025-04-30 06:00:00', NULL, 'Corporativo', '/responsiva/files/gabrielaalvarez/responsivas/brnb42200d75c06092667_2025-05-05_182829.pdf', 'asignado'),
(135, 111, 163, '2025-05-05 06:00:00', '2026-01-16 18:47:44', 'Nominas', '/responsiva/files/laura-elenazarco/responsivas/brnb42200d75c06092668_2025-05-05_184627.pdf', 'cambio'),
(136, 107, 82, '2025-05-09 06:00:00', NULL, 'Casas de altos', '/responsiva/files/erika-joshelinearevalos/responsivas/brnb42200d75c06094174_2025-05-13_204955.pdf', 'asignado'),
(137, 91, 164, '2025-04-01 06:00:00', NULL, 'Corporativo', '/responsiva/files/mariselaagredano/responsivas/brnb42200d75c06088411_2025-05-06_192418.pdf', 'asignado'),
(138, 191, 166, '2025-05-09 06:00:00', '2025-05-06 22:23:37', 'Nominas', '/responsiva/files/empleadoprueba/responsivas/formato-permiso-administrativo-ok_2025-05-06_221649.pdf', 'recepcion'),
(139, 191, 166, '2025-05-23 06:00:00', '2025-05-06 23:29:09', 'weq', '/responsiva/files/empleadoprueba/responsivas/formato-permiso-administrativo-ok_2025-05-06_222810.pdf', 'cambio'),
(140, 190, 165, '2025-05-06 06:00:00', NULL, 'Romero', '/responsiva/files/jose-luisanaya/responsivas/brnb42200d75c06092767_2025-05-06_222854.pdf', 'asignado'),
(141, 192, 168, '2022-11-15 06:00:00', '2025-11-25 16:09:10', 'Ojo de agua', '/responsiva/files/miguel-angelmora/responsivas/miguel-angel-mora-villa_2025-05-06_232254.pdf', 'cambio'),
(142, 191, 166, '2022-12-01 06:00:00', NULL, 'gtrty', '/responsiva/files/empleadoprueba/responsivas/miguel-ramirez_2025-05-06_233249.pdf', 'asignado'),
(143, 193, 169, '2025-05-09 06:00:00', '2025-11-25 16:06:38', 'Casas de altos', '/responsiva/files/martinbarbosa/responsivas/brnb42200d75c06094179_2025-05-13_205409.pdf', 'cambio'),
(144, 194, 105, '2025-05-09 06:00:00', NULL, 'La loma', '/responsiva/files/jorge-eduardoramirez/responsivas/nota-de-remision-word_2025-05-09_225946.pdf', 'asignado'),
(145, 195, 79, '2025-05-09 06:00:00', '2025-05-13 20:57:00', 'Casas de altos', '/responsiva/files/yaneth-cristinaruiz/responsivas/nota-de-remision-word_2025-05-09_231320.pdf', 'cambio'),
(146, 196, 174, '2025-05-09 06:00:00', NULL, 'Casas de altos', '/responsiva/files/americagutierrez/responsivas/brnb42200d75c06094176_2025-05-13_205109.pdf', 'asignado'),
(147, 166, 173, '2023-12-07 06:00:00', '2025-11-25 16:08:07', 'Romero', '/responsiva/files/elva-abigailortiz/responsivas/brnb42200d75c06094187_2025-05-09_233133.pdf', 'cambio'),
(148, 197, 114, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/lizbeth-marielperez/responsivas/brnb42200d75c06097825_2025-05-27_182323.pdf', 'asignado'),
(149, 198, 107, '2025-05-26 00:00:00', NULL, 'AHUALULCO', '/responsiva/files/elsa-paolaruiz/responsivas/paola_2025-05-28_193036.pdf', 'asignado'),
(150, 132, 65, '2025-05-01 06:00:00', NULL, 'NOMINAS', '/responsiva/files/paola-ivonneponce/responsivas/nota-de-remision-word_2025-05-12_223442.pdf', 'asignado'),
(151, 199, 175, '2025-05-09 06:00:00', '2025-06-13 17:31:04', 'CASAS DE ALTOS', '/responsiva/files/guadalupe-esperanzagil/responsivas/brnb42200d75c06094186_2025-05-13_220734.pdf', 'cambio'),
(152, 200, 178, '2025-05-01 06:00:00', '2025-07-11 16:53:49', 'ROMERO', '/responsiva/files/ceciliarodriguez/responsivas/nota-de-remision-word_2025-05-12_225045.pdf', 'cambio'),
(153, 201, 172, '2025-05-01 06:00:00', '2025-05-13 21:57:29', 'ROMERO', '/responsiva/files/andrea-estephaniaojeda/responsivas/nota-de-remision-word_2025-05-12_230654.pdf', 'cambio'),
(154, 202, 171, '2025-05-01 06:00:00', NULL, 'OJO DE AGUA', '/responsiva/files/karen-alejandragonzalez/responsivas/nota-de-remision-word_2025-05-12_231437.pdf', 'asignado'),
(155, 203, 100, '2024-09-25 06:00:00', NULL, 'ZAPOTE', '/responsiva/files/salvador-manuelavia/responsivas/brnb42200d75c06094884_2025-05-13_190605.pdf', 'asignado'),
(156, 151, 79, '2025-05-13 06:00:00', '2025-08-18 18:27:51', 'Casas de Altos', '/responsiva/files/yaneth-cristinaruiz/responsivas/brnb42200d75c06094178_2025-05-13_205824.pdf', 'cambio'),
(157, 204, 104, '2025-05-09 06:00:00', '2025-06-13 17:39:06', 'Potrero', '/responsiva/files/jessyca-yanethmora/responsivas/brnb42200d75c06094184_2025-05-13_215547.pdf', 'cambio'),
(158, 205, 172, '2025-05-09 06:00:00', NULL, 'Romero', '/responsiva/files/jose-luisrodriguez/responsivas/brnb42200d75c06094185_2025-05-13_220100.pdf', 'asignado'),
(159, 6, 185, '2025-04-01 00:00:00', '2025-06-09 21:29:30', 'CORPORATIVO', '/responsiva/files/laura-giselamolina/responsivas/brnb42200d75c06088409_2025-05-16_173120.pdf', 'cambio'),
(160, 206, 115, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/raymundopascual/responsivas/brnb42200d75c06097829_2025-05-27_182410.pdf', 'asignado'),
(161, 207, 116, '2025-05-16 00:00:00', '2025-05-16 20:51:30', 'ATEMAJAC', '/responsiva/files/ana-rosagutierrez/responsivas/a417_2025-05-16_204150.pdf', 'cambio'),
(162, 176, 116, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/maria-ritasolorzano/responsivas/brnb42200d75c06097827_2025-05-27_182930.pdf', 'asignado'),
(163, 183, 188, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/ana-cristinaguzman/responsivas/brnb42200d75c06097823_2025-05-27_183035.pdf', 'asignado'),
(164, 184, 186, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/ivonlopez/responsivas/brnb42200d75c06097826_2025-05-27_182140.pdf', 'asignado'),
(165, 208, 187, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/pabloguadalupe/responsivas/brnb42200d75c06097820_2025-05-27_183519.pdf', 'asignado'),
(166, 209, 189, '2025-05-16 00:00:00', '2025-05-30 14:59:37', 'ATEMAJAC', '/responsiva/files/nancy-esmeraldaramirez/responsivas/brnb42200d75c06097821_2025-05-27_183552.pdf', 'cambio'),
(167, 210, 111, '2025-05-16 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/vanessa-jazminmares/responsivas/brnb42200d75c06097828_2025-05-27_182051.pdf', 'asignado'),
(168, 211, 102, '2025-05-09 00:00:00', '2025-08-18 18:00:48', 'Potrero', '/responsiva/files/daniel-geovannytolentino/responsivas/brnb42200d75c06096778_2025-05-22_192256.pdf', 'cambio'),
(169, 174, 182, '2025-05-26 00:00:00', NULL, 'Ahualulco', '/responsiva/files/maria-patriciabanuelos/responsivas/nota-de-remision-word_2025-05-26_195924.pdf', 'asignado'),
(170, 209, 190, '2025-05-29 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/nancy-esmeraldaramirez/responsivas/parte2_2025-05-30_150032.pdf', 'asignado'),
(171, 207, 110, '2025-05-29 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/ana-rosagutierrez/responsivas/parte2_2025-05-30_150346.pdf', 'asignado'),
(172, 177, 191, '2023-07-05 00:00:00', NULL, 'ATEMAJAC', '/responsiva/files/abrahamgarcia/responsivas/nota-de-remision-word_2025-06-02_192311.pdf', 'asignado'),
(173, 157, 33, '2025-06-06 00:00:00', NULL, 'Corporativo/casas de altos', '/responsiva/files/martin-alejandroesparza/responsivas/brnb42200d75c06099811_2025-06-09_212827.pdf', 'asignado'),
(174, 212, 183, '2025-06-11 00:00:00', NULL, 'POTRERO', '/responsiva/files/ernestogutierrez/responsivas/brnb42200d75c06100109_2025-06-13_172936.pdf', 'asignado'),
(175, 93, 35, '2025-06-30 00:00:00', NULL, 'CORPORATIVO', '/responsiva/files/ana-liliacortez/responsivas/brnb42200d75c06102893_2025-06-30_201716.pdf', 'asignado'),
(176, 213, 83, '2025-07-07 00:00:00', '2025-08-18 18:27:44', 'Casas de Altos', '/responsiva/files/juan-manuelrosas/responsivas/brnb42200d75c06102982_2025-07-07_215548.pdf', 'cambio'),
(177, 142, 117, '2025-07-09 00:00:00', NULL, 'Nominas', '/responsiva/files/sandy-maribelromero/responsivas/brnb42200d75c06103005_2025-07-09_200459.pdf', 'asignado'),
(178, 88, 193, '2025-07-09 00:00:00', NULL, 'Corporativo', '/responsiva/files/mayra-elizabethsepulveda/responsivas/brnb42200d75c06103092_2025-07-10_201000.pdf', 'asignado'),
(179, 162, 14, '2025-07-11 00:00:00', NULL, 'Romero', '/responsiva/files/ceciliarodriguez/responsivas/brnb42200d75c06103097_2025-07-11_165558.pdf', 'asignado'),
(180, 165, 0, '2025-07-16 00:00:00', '2025-07-17 13:51:22', 'CASAS DE ALTOS', '/responsiva/files/miguel-angelramirez/responsivas/brnb42200d75c06103262_2025-07-16_224121.pdf', 'recepcion'),
(181, 165, 194, '2025-07-15 00:00:00', NULL, 'CASAS DE ALTOS', '/responsiva/files/miguel-angelramirez/responsivas/brnb42200d75c06103262-1_2025-07-17_135226.pdf', 'asignado'),
(182, 214, 184, '2025-07-28 00:00:00', NULL, 'NOMINAS', '/responsiva/files/dulce-mariamanzo/responsivas/dulce-maria-manzo-_2025-07-28_193400.pdf', 'asignado'),
(183, 106, 196, '2025-07-18 00:00:00', NULL, 'Corporativo', '/responsiva/files/luis-albertofernandez/responsivas/brnb42200d75c06104205_2025-07-31_162524.pdf', 'asignado'),
(184, 130, 44, '2025-07-24 00:00:00', '2025-12-23 17:00:39', 'Nominas', '/responsiva/files/maria-del-carmenvaldez/responsivas/brnb42200d75c06104202_2025-07-31_162612.pdf', 'recepcion'),
(185, 215, 58, '2025-07-24 00:00:00', NULL, 'Nominas', '/responsiva/files/alicia-mariejonh/responsivas/brnb42200d75c06104203_2025-07-31_163041.pdf', 'asignado'),
(186, 114, 71, '2025-07-24 00:00:00', NULL, 'Nominas', '/responsiva/files/ana-isabelgonzalez/responsivas/brnb42200d75c06104204_2025-07-31_163149.pdf', 'asignado'),
(187, 217, 38, '2025-07-23 00:00:00', '2025-10-27 17:10:59', 'Nominas', '/responsiva/files/anelsyrodriguez/responsivas/brnb42200d75c06105263_2025-08-18_180215.pdf', 'cambio'),
(188, 136, 19, '2025-08-13 00:00:00', NULL, 'Nominas', '/responsiva/files/sandra-luciavazquez/responsivas/brnb42200d75c06105262_2025-08-18_180322.pdf', 'asignado'),
(189, 216, 167, '2025-08-15 00:00:00', '2026-02-12 19:09:20', 'Nominas', '/responsiva/files/karla-cristinaduenas/responsivas/brnb42200d75c06105260_2025-08-18_180408.pdf', 'cambio'),
(190, 211, 197, '2025-08-13 00:00:00', '2025-11-25 16:35:45', 'Nominas', '/responsiva/files/daniel-geovannytolentino/responsivas/brnb42200d75c06105261_2025-08-18_181128.pdf', 'cambio'),
(191, 218, 53, '2025-08-18 00:00:00', '2025-09-22 16:44:27', 'Nominas', '/responsiva/files/georginarangel/responsivas/brnb42200d75c06105268_2025-08-18_183159.pdf', 'cambio'),
(192, 121, 43, '2025-08-18 00:00:00', '2025-09-22 16:43:35', 'Nominas', '/responsiva/files/cintya-lorenaaguinoga/responsivas/brnb42200d75c06105264_2025-08-18_183240.pdf', 'cambio'),
(193, 219, 175, '2025-08-18 00:00:00', '2025-10-27 17:13:34', 'Casas de altos', '/responsiva/files/guadalupe-montserratbautista/responsivas/brnb42200d75c06105265_2025-08-18_183345.pdf', 'recepcion'),
(194, 151, 83, '2025-08-18 00:00:00', NULL, 'Casas de altos', '/responsiva/files/yaneth-cristinaruiz/responsivas/brnb42200d75c06105266_2025-08-18_183441.pdf', 'asignado'),
(195, 220, 24, '2025-08-18 00:00:00', '2025-11-07 23:12:01', 'Casas de altos', '/responsiva/files/enrique-samuelbarajas/responsivas/brnb42200d75c06105267_2025-08-18_183530.pdf', 'recepcion'),
(196, 221, 68, '2025-08-18 00:00:00', NULL, 'Nominas', '/responsiva/files/arlette-denissegonzalez/responsivas/brnb42200d75c06105283_2025-08-18_191401.pdf', 'asignado'),
(197, 164, 69, '2025-08-26 00:00:00', '2025-12-30 20:24:52', 'Nominas', '/responsiva/files/michel-alejandrogonzalez/responsivas/brnb42200d75c06106166_2025-08-28_172552.pdf', 'cambio'),
(198, 199, 85, '2025-09-10 00:00:00', NULL, 'Casas de Altos', '/responsiva/files/guadalupe-esperanzagil/responsivas/brnb42200d75c06107387_2025-09-11_150442.pdf', 'asignado'),
(199, 121, 53, '2025-09-22 00:00:00', NULL, 'Nominas', '/responsiva/files/cintya-lorenaaguinoga/responsivas/brnb42200d75c06108740_2025-09-22_171342.pdf', 'asignado'),
(200, 218, 63, '2025-09-22 00:00:00', NULL, 'Nominas', '/responsiva/files/georginarangel/responsivas/brnb42200d75c06108741_2025-09-22_171422.pdf', 'asignado'),
(201, 222, 26, '2025-09-22 00:00:00', NULL, 'Corporativo', '/responsiva/files/luis-eduardohernandez/responsivas/brnb42200d75c06109971_2025-10-06_172545.pdf', 'asignado'),
(202, 189, 45, '2025-10-09 00:00:00', NULL, 'Nominas', '/responsiva/files/aurora-guadalupehernandez/responsivas/brnb42200d75c06111096_2025-10-14_150350.pdf', 'asignado'),
(203, 217, 175, '2025-10-27 00:00:00', NULL, 'Oficina 2', '/responsiva/files/anelsyrodriguez/responsivas/brnb42200d75c06112332_2025-10-27_171450.pdf', 'asignado'),
(204, 223, 29, '2025-10-24 00:00:00', NULL, 'General', '/responsiva/files/julio-cesarcejudo/responsivas/brnb42200d75c06112331_2025-10-27_172002.pdf', 'asignado'),
(205, 224, 25, '2025-10-29 00:00:00', NULL, 'oficina 1', '/responsiva/files/mayra-susanaramirez/responsivas/brnb42200d75c06113745_2025-11-07_231856.pdf', 'asignado'),
(206, 225, 24, '2025-11-10 00:00:00', NULL, 'Corporativo', '/responsiva/files/fatima-ivannavelazquez/responsivas/brnb42200d75c06113747_2025-11-10_211737.pdf', 'asignado'),
(207, 226, 95, '2025-12-16 06:00:00', NULL, 'Potrero', '/responsiva/files/jose-fernandopulido/responsivas/brwac50deaf283c029639_2025-12-22_224240.pdf', 'asignado'),
(208, 134, 44, '2025-12-23 06:00:00', NULL, 'NOMINAS', '/responsiva/files/maricarmenhernandez/responsivas/brwac50deaf283c029717_2025-12-23_174558.pdf', 'asignado'),
(209, 164, 38, '2025-12-29 06:00:00', NULL, 'Ojo de agua', '/responsiva/files/michel-alejandrogonzalez/responsivas/brwac50deaf283c030119_2025-12-30_202546.pdf', 'asignado'),
(210, 227, 199, '2026-01-02 06:00:00', NULL, 'Casas de Altos', '/responsiva/files/miriamesqueda/responsivas/brwac50deaf283c030220_2026-01-05_181547.pdf', 'asignado'),
(211, 111, 69, '2026-01-16 06:00:00', NULL, 'Nominas', '/responsiva/files/laura-elenazarco/responsivas/brwac50deaf283c030940_2026-01-16_184853.pdf', 'asignado'),
(212, 131, 52, '2026-01-15 06:00:00', NULL, 'RH', '/responsiva/files/melissadiaz/responsivas/solicitud-de-equipo-1-1_2026-01-22_172452.pdf', 'asignado'),
(213, 228, 1, '2026-02-03 06:00:00', NULL, 'Corporativo', '/responsiva/files/christian-amaurymoreno/responsivas/brwac50deaf283c031817_2026-02-03_180812.pdf', 'asignado'),
(214, 216, 163, '2026-02-11 06:00:00', NULL, 'Nominas', '/responsiva/files/karla-cristinaduenas/responsivas/brwac50deaf283c032810_2026-02-12_233009.pdf', 'asignado'),
(215, 229, 201, '2026-01-16 06:00:00', NULL, 'Atemajac', '/responsiva/files/ana-zucethde-jesus/responsivas/brwac50deaf283c032844_2026-02-19_150929.pdf', 'asignado'),
(216, 230, 51, '2026-02-12 06:00:00', NULL, 'Nominas', '/responsiva/files/jos-armandoibarra/responsivas/brwac50deaf283c032845_2026-02-19_151354.pdf', 'asignado'),
(217, 140, 73, '2024-10-03 06:00:00', NULL, 'Nominas', '/responsiva/files/maria-fernandaramirez/responsivas/brnb42200d75c060880392025-03-31232919_2026-02-19_153420.pdf', 'asignado');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `centrocoste`
--

CREATE TABLE `centrocoste` (
  `id` int(11) NOT NULL,
  `centroCoste` varchar(50) NOT NULL,
  `empresa` varchar(50) NOT NULL,
  `rancho` varchar(20) NOT NULL,
  `cultivo` varchar(20) NOT NULL,
  `variedad` varchar(100) NOT NULL,
  `porcentajes` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `centrocoste`
--

INSERT INTO `centrocoste` (`id`, `centroCoste`, `empresa`, `rancho`, `cultivo`, `variedad`, `porcentajes`) VALUES
(4, 'MFIMAM Ario/Maíz', 'Moras Finas', 'Potrero', 'Maiz', 'Maiz,NSC', '100,0'),
(6, 'BCEMLL La Loma/Zarzamora', 'Bayas del Centro', 'La Loma', 'Zarzamora', 'Paulinas MC,BT304 MC,Lauritas MC,Rebecas MC,Elviras MC,Normitas MC,NSC', '30,20,15,20,5,10,0'),
(8, 'BCEMZ Zapote/Zarzamora', 'Bayas del Centro', 'Zapote', 'Zarzamora', 'Elviras MC,Rebecas MC,Paulinas MC,Rebecas NP,NSC', '45,15,25,15,0'),
(10, 'MFIMSG Santiaguillo/Frambueza', 'Moras Finas', 'Romero', 'Frambueza', 'Mya MC,Marilym MC,NSC', '70,30,0'),
(11, 'BIOJATA Atemajac/Arandano', 'Bioagricultura', 'Atemajac', 'Arandano', 'Arana MC,Corrina MC,Dupree MC,Rosita MC,NSC\n', '50,15,10,25,0'),
(14, 'MFIMAS Ario/Fresa', 'Moras Finas', 'Potrero', 'Fresa', 'Minerva NP,Veronica NP,Marisabel NP,JC033,JC032,NSC', '52,26,13,5,4,0'),
(17, 'MFIMAF Ario/Frambueza', 'Moras Finas', 'Potrero', 'Frambueza', 'Mya MC 3,Marilyn MC,Mya MC,Marilyn NP,Mya NP,NSC', '30,30,20,10,10,0'),
(18, 'BIOJATF Atemajac/Fresa', 'Bioagricultura', 'Atemajac', 'Fresa', 'Minerva NP,Dayana NP,NSC', '80,20,0'),
(19, 'MFIMPI Paraíso/Zarzamora', 'Moras Finas', 'Romero', 'Zarzamora', 'Lauritas MC,Rebecas MC,Elviras MC,Normitas MC,Paulinas MC,NSC', '80,20,0,0,0,0'),
(20, 'MFIMJ Jimenez/Fresa', 'Moras Finas', 'Romero', 'Fresa', 'Veronica NP,NSC', '100,0'),
(24, 'MFIMMPS Rincón/Frambueza', 'Moras Finas', 'Romero', 'Frambueza\n', 'Marilyn NP,Mya NP,NSC', '75,25,0'),
(27, 'BCEMOD Ojo de Agua/Arandano', 'Bayas del Centro', 'Ojo de Agua', 'Arandano', 'Aranas,Kirras,Dupree,Corrina,NSC', '50,10,15,25,0'),
(29, 'MFIMCA Casas de Altos/Zarzamora', 'Moras Finas', 'Casas de Altos', 'Zarzamora', 'Rebecas MC,NSC', '100,0'),
(30, 'MFIMGZ Guzman/Frambueza', 'Moras Finas', 'Romero', 'Frambueza', 'Mya MC,NSC', '100,0'),
(32, 'BCEODA Ojo de Agua/Zarzamora', 'Bayas del Centro', 'Ojo de Agua', 'Zarzamora', 'Lauritas MC,Rebecas MC,Rebecas NP,Elviras MC,Normitas MC,NSC', '50,10,15,10,15,0'),
(34, 'MFIMCV Chivas/Fresa', 'Moras Finas', 'Romero', 'Fresa', 'Minerva NP,Veronica NP,NSC', '75,25,0'),
(35, 'MFIMPRN Presa/Frambueza', 'Moras Finas', 'Romero', 'Frambueza', 'Marilyn NP,Mya NP,NSC', '45,55,0'),
(36, 'BIOJOHA  Ahualulco/Zarzamora', 'Bioagricultura', 'Ahualulco', 'Zarzamora', 'Lauritas MC,Paulinas MC,Rebecas MC,NSC', '15,15,70,0'),
(37, 'EPAJSF Seccion 7 Fresas/fresa', 'Lugar Agricola', 'Seccion 7 Fresas', 'Fresa', 'Minerva MC,Minerva NP,Dayana NP,NSC', '55,15,30,0'),
(38, 'BIOJVIATM - Vivienda Atemajac', 'Bioagricultura', 'Atemajac', 'General', 'General,NSC', '100,0'),
(39, 'BCEMOAA  /Oficinas Michoacan', 'Bayas del Centro', 'Administrativo', 'Administrativo', '', ''),
(40, 'MFIMOAA /Oficinas Michoacan', 'Moras Finas', 'Administrativo', 'Administrativo', 'Administrativo', 'Administrativo'),
(41, 'BIOJOAA  /Oficinas Michoacan', 'Bioagricultura', 'Administrativo', 'Administrativo', '', '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `equipos`
--

CREATE TABLE `equipos` (
  `id` bigint(20) NOT NULL,
  `equipo` text NOT NULL,
  `marca` text NOT NULL,
  `modelo` text NOT NULL,
  `noEconomico` varchar(50) DEFAULT NULL,
  `ns` text NOT NULL,
  `tag` text NOT NULL,
  `url_factura` text DEFAULT NULL,
  `foto` text DEFAULT NULL,
  `empresa_pertenece` text DEFAULT NULL,
  `centro_coste` text NOT NULL,
  `fecha_baja` timestamp NULL DEFAULT NULL,
  `documento_baja` text DEFAULT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` varchar(20) CHARACTER SET utf8 COLLATE utf8_spanish2_ci NOT NULL DEFAULT 'disponible'
) ENGINE=InnoDB DEFAULT CHARSET=ucs2 COLLATE=ucs2_spanish2_ci;

--
-- Volcado de datos para la tabla `equipos`
--

INSERT INTO `equipos` (`id`, `equipo`, `marca`, `modelo`, `noEconomico`, `ns`, `tag`, `url_factura`, `foto`, `empresa_pertenece`, `centro_coste`, `fecha_baja`, `documento_baja`, `fecha_creacion`, `status`) VALUES
(1, 'LAPTOP', 'LENOVO', 'L15', NULL, 'PF35L5B1', 'pf35l5b1', '/responsiva/files/Facturas/aaa1139d-bf57-4dc7-9ac2-4a4294b6d8461000000000xx0_2025-04-08_183045.pdf', '/responsiva/files/Fotos/cor-l-pf35l5b1-01-l_2025-04-01_175645.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(2, 'LAPTOP', 'DELL', 'VOSTRO 15', NULL, 'ST4GMKJ', 'ST4GMKJ', '/responsiva/files/Facturas/23431a1a-3f7d-46d8-8159-c4ae49cbae741000000000xx0_2025-04-08_203644.pdf', '/responsiva/files/Fotos/cor-d-st4gmkj-05-l_2025-04-01_174306.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(3, 'LAPTOP', 'LENOVO', 'E16 GEN1', NULL, '21JU-000CLM', 'PF-4NARD1', '/responsiva/files/Facturas/c7ffcf9c-2fcc-4c75-9d8c-7aa39ccb95a81000000000xx0_2025-04-08_185047.pdf', '/responsiva/files/Fotos/cor-l-pf4nard1-06-l_2025-04-01_175351.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(4, 'Desktop', 'DELL', 'Optiplex 3060', NULL, '786540074', 'ST4KY2RD2', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153314.pdf', '/responsiva/files/Fotos/cor-d-st4ky2rd2-06-d_2025-04-01_181036.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(5, 'LAPTOP', 'LENOVO', 'LENOVO L14', NULL, 'PF-4D0TNZ', 'PF-4D0TNZ', '/responsiva/files/Facturas/aaa1aa6a-a0cf-4b6e-ac63-83bde36f94881000000000xx0_2025-04-08_233200.pdf', '/responsiva/files/Fotos/cor-l-pf4d0tnz-24-l_2025-04-01_175252.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(6, 'LAPTOP', 'LENOVO', 'LENOVO L15', NULL, 'PF-358RCP', 'PF-358RCP', '/responsiva/files/Facturas/aaa1f14d-34e8-4da6-a653-85251e608e741000000000xx0_2025-04-08_192416.pdf', '/responsiva/files/Fotos/cor-l-pf358rcp-08-l_2025-04-01_175916.jpg', 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(7, 'LAPTOP', 'LENOVO', 'L15', NULL, 'PF-358TJJ', 'PF-358TJJ', '/responsiva/files/Facturas/a625_2026-01-13_230741.pdf', '/responsiva/files/Fotos/cor-l-pf358tjj-09-l_2026-01-13_230514.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(8, 'LAPTOP', 'LENOVO', 'L15', NULL, '20U4SP96R00', 'PF39VHCM', NULL, '/responsiva/files/Fotos/cor-l-pf39vhcm-07-l_2026-01-13_230628.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(9, 'LAPTOP', 'LENOVO', 'LENOVOE16', NULL, 'PF4QXBR7', 'PF4QXBR7', NULL, '/responsiva/files/Fotos/cor-l-pf4qxbr7-15-l_2025-04-01_175613.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(10, 'Laptop', 'DELL', 'VOSTRO 15', NULL, '5334117987', '2G7SNS3', '/responsiva/files/Facturas/aaa15458-3bdc-4b27-9867-52d7cfe29e301000000000xx0_2025-04-08_211326.pdf', '/responsiva/files/Fotos/cor-d-2g7sns3-03-l_2025-04-01_174131.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(11, 'LAPTOP', 'LENOVO', 'L15 GEN2', NULL, 'PF4CVBF', 'PF4CVBF', '/responsiva/files/Facturas/37812cfc-dba0-4d8a-8079-8af3a21580451000000000xx0_2025-04-08_195959.pdf', '/responsiva/files/Fotos/cor-l-pf4cvfbf-20-l_2025-04-01_175207.jpg', 'Bayas del Centro', 'BCEMOAA  /Administrativo', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(12, 'LAPTOP', 'LENOVO', 'L15', NULL, 'PF-39VQ2H', 'PF-39VQ2H', '/responsiva/files/Facturas/180c8f18-6704-43e7-ac0e-bdbde0e298a61000000000xx0_2025-04-08_201552.pdf', '/responsiva/files/Fotos/cor-l-pf39vq2h-18-l_2025-04-01_175834.jpg', 'Bayas del Centro', 'BCEMOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(13, 'LAPTOP', 'DELL', 'VOSTRO 15', NULL, '12645910479', '5T51QZ3', '/responsiva/files/Facturas/b4e44a27-d65f-4386-b1c9-8fffafee1def1000000000xx0_2025-04-08_204924.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'inactivo'),
(14, 'Laptop', 'DELL', 'Vostro 14', NULL, '13543172750', '67Z96Z2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(16, 'LAPTOP', 'DELL', 'NA', NULL, '25296324591', 'BMCS0Z3', '/responsiva/files/Facturas/315d7f0a-6b90-46de-a902-721499de60511000000000xx0_2025-04-08_211632.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(17, 'Laptop', 'LENOVO', 'E16', NULL, 'PF-4NV2MV', 'PF-4NV2MV', '/responsiva/files/Facturas/f86c252a-ac95-4840-82f1-09ce67c570eb1000000000xx0_2025-04-08_211835.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(18, 'Desktop', 'DELL', 'Optiplex7080', NULL, '41958836318', 'J9X7HB2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(19, 'Desktop', 'DELL', 'Optiplex 3050', NULL, '4368468098', '208VFK2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(20, 'LAPTOP', 'LENOVO', 'L15', NULL, 'PW05YF1E', 'PW05YF1E', '/responsiva/files/Facturas/aaa133ac-56bb-495a-ab39-ab977960c2551000000000xx0_2025-04-08_213222.pdf', '/responsiva/files/Fotos/cor-l-pw05yf1e-04-l_2025-04-01_180020.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(21, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '18328015767', '8F40ZH3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(22, 'Desktop', 'DELL', 'Optiplex 3060', NULL, '17454567818', 'ST6ZVKDW3', NULL, '/responsiva/files/Fotos/cor-d-st6zvkdw3-23-l_2025-04-01_174431.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(24, 'Desktop', 'DELL', 'NA', NULL, '7505039090', 'ST3G4B182', NULL, '/responsiva/files/Fotos/cor-d-st3g4b182-09-d_2025-04-01_180233.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(25, 'LAPTOP', 'LENOVO', 'NA', NULL, 'PF4NDSFB', 'PF4NDSFB', '/responsiva/files/Facturas/c7ffcf9c-2fcc-4c75-9d8c-7aa39ccb95a81000000000xx0_2025-04-08_185435.pdf', '/responsiva/files/Fotos/nom-l-pf4ndsfb-02-l_2025-04-01_181646.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(26, 'LAPTOP', 'LENOVO', 'NA', NULL, 'PF-2LCJSN', 'PF-2LCJSN', NULL, '/responsiva/files/Fotos/cor-l-pf2lcjsn-14-l_2025-04-01_175025.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(27, 'Desktop', 'DELL', 'Optiplex 9020', NULL, '7828025510', '3LGLR52', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(28, 'laptop', 'LENOVO', 'L14', NULL, 'PF-2LB380', 'PF-2LB380', NULL, '/responsiva/files/Fotos/cor-l-pf2lb380-10-l_2025-04-01_174837.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(29, 'Laptop', 'DELL', 'VOSTRO 14 3405', NULL, '37839368775', 'HDSKZT3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(30, 'LAPTOP', 'LENOVO', 'L15', NULL, '20X4SC4200', 'PF-4CL8BJM', '/responsiva/files/Facturas/00b7f5dd-83ea-41d0-8db5-3f42e5443e8f1000000000xx0_2025-04-08_200735.pdf', '/responsiva/files/Fotos/cor-l-pf4clbjm-21-l_2025-04-01_175127.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(31, 'Desktop', 'DELL', ' Optiplex 3060', NULL, '16315336082', '7HTQ9W2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(32, 'LAPTOP', 'Lenovo', 'ThinkPad E16', NULL, 'PF4NC47P', 'PF-4NC47P', NULL, '/responsiva/files/Fotos/cor-l-pf4nc47p-11-l_2025-04-01_175433.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(33, 'LAPTOP', 'DELL', 'VOSTRO3400', NULL, '26705736975', 'C9NWMJ3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(34, 'Desktop', 'DELL', 'Optiplex 3050', NULL, 'GLJJBM2', 'GLJJBM2', NULL, '/responsiva/files/Fotos/cor-d-gljjbm2-01-d_2025-04-01_180155.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(35, 'LAPTOP', 'DELL', 'NA', NULL, 'ST98ZZPZ3', 'ST98ZZPZ3', '/responsiva/files/Facturas/b4e44a27-d65f-4386-b1c9-8fffafee1def1000000000xx0_2025-04-08_205033.pdf', '/responsiva/files/Fotos/cor-d-st98zzpz3-12-l_2025-04-01_174532.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(36, 'laptop', 'DELL', 'INSPIRON 15', NULL, '16230029396', '6ZVKDW3', '/responsiva/files/Facturas/10ea20a9-4ed8-4e73-9ec2-2f887919b0ea1000000000xx0_2025-04-08_202516.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(37, 'Laptop', 'DELL', 'Vostro 14', NULL, '21692322947', '9YR1RJ2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(38, 'Desktop', 'DELL', ' Optiplex 3060', NULL, '37932307490', 'HFBWZS2', NULL, '/responsiva/files/Fotos/cor-d-sthf8wzs2-08-d_2025-04-01_181231.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(39, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '37537154211', 'H8SNHK3', '/responsiva/files/Facturas/37537154211_2025-04-09_191315.pdf', NULL, 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(40, 'Desktop', 'DELL', 'OPTIPLEX', NULL, '35561173538', 'GC47D42', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(42, 'DESKTOP', 'DELL', 'OPTIPLEX 3050', NULL, '27413757326', 'CLDFYJ2  ', '/responsiva/files/Facturas/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_200700.pdf', '/responsiva/files/Fotos/nom-d-cldfyj2-05-d_2025-04-01_182521.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(43, 'DESKTOP', 'DELL', 'OPTIPLEX3060', NULL, '7870585610', '3M5XYQ2', '/responsiva/files/Facturas/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_200125.pdf', '/responsiva/files/Fotos/nom-d-3m5xyq2-08-d_2025-04-01_181925.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(44, 'DESKTOP', 'NA', 'Ensamblada', NULL, 'ZMR-NOMINAS-XCASE', 'NOM-E-ENSAMBLADA1-17-D', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(45, 'DESKTOP', 'DELL', 'Optiplex 9020', NULL, '3903506714', '1SK1P22', NULL, '/responsiva/files/Fotos/nom-d-1sk1p22-01-d_2025-04-01_181837.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(46, 'DESKTOP', 'DELL', 'VOSTRO 3471', NULL, '17396679567', '7ZPJ7V3', '/responsiva/files/Facturas/aaa1b66f-c781-4868-a1a0-628e945f06b71000000000xx0_2025-04-08_201409.pdf', '/responsiva/files/Fotos/nom-d-7zpj7v3-15-d_2025-04-01_182306.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(47, 'DESKTOP', 'NA', 'ENSAMBLADO', NULL, '4.62276E+11', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(48, 'DESKTOP', 'DELL', 'VOSTRO', NULL, '14043701919', '6G999R3', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_152848.pdf', '/responsiva/files/Fotos/nom-d-6g999r3-16-d_2025-04-01_182147.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(49, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '5332401758', '2G6RVJ2', '/responsiva/files/Facturas/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_202145.pdf', '/responsiva/files/Fotos/nom-d-2g6rvj2-07-l_2025-04-01_181341.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(50, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '2256680163', '11BKHK3', NULL, '/responsiva/files/Fotos/nom-d-11bkhk3-05-l_2025-04-01_181406.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(51, 'DESKTOP', 'HP', 'HP', NULL, '8CG8502N08', 'NA', '/responsiva/files/Facturas/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_202324.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(52, 'LAPTOP', 'DELL', 'INSPIRON 15', NULL, '30262481031', 'DWHHZT3', '/responsiva/files/Facturas/aaa1fc22-02d4-40fd-a9bb-d09e0a5df0581000000000xx0_2025-04-08_210652.pdf', '/responsiva/files/Fotos/nom-d-dwhhzt3-03-l_2025-04-01_181509.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(53, 'DESKTOP', 'DELL', 'OPTIPLEX3060', NULL, '8734190870', '40G40T2', '/responsiva/files/Facturas/aaa6121a-1f7d-45cc-a5b7-b96d0f7c901b_2025-04-08_232837.pdf', '/responsiva/files/Fotos/nom-d-40g40t2-22-d_2025-04-01_182354.jpg', 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(54, 'DESKTOP', 'DELL', 'VOSTRO 3471', NULL, '6516814179', '2ZRXY03', '/responsiva/files/Facturas/acb647c6-366a-7f40-9513-374932208212_2025-04-08_233003.pdf', '/responsiva/files/Fotos/nom-d-2zrxy03-10-d_2025-04-01_181859.jpg', 'Bayas del Centro', 'BCEMOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(55, 'DESKTOP', 'DELL', 'INSPIRON', NULL, '3425746354', 'FQK0BZ2', '/responsiva/files/Facturas/4f30693f-e127-465e-9e08-d43d91923491_2025-04-08_233151.pdf', '/responsiva/files/Fotos/nom-d-fqk0bz2-06-d_2025-04-01_182625.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(56, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '19186456502', '8TB4CL2', '/responsiva/files/Facturas/d6d5d240-14d4-49f4-b342-524532e1f333_2025-04-08_233416.pdf', NULL, 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(57, 'DESKTOP', 'DELL', 'OPT 3090', NULL, '16056704775', '7DJQWP3', NULL, '/responsiva/files/Fotos/nom-d-7djqwp3-11-d_2025-04-01_182211.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(58, 'DESKTOP', 'DELL', 'VOSTRO 3090', NULL, '33028139955', 'F683NW3', '/responsiva/files/Facturas/aaa16691-bbd4-452f-b34f-36a5bff327b31000000000xx0_2025-04-08_203727.pdf', '/responsiva/files/Fotos/nom-d-f683nw3-09-d_2025-04-01_182549.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(59, 'DESKTOP', 'DELL', 'VOSTRO 3090', NULL, '43262301855', 'JVH99R3', '/responsiva/files/Facturas/d6d5d240-14d4-49f4-b342-524532e1f333_2025-04-08_233640.pdf', '/responsiva/files/Fotos/nom-d-jvh99r3-21-d_2025-04-01_183050.jpg', 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(60, 'LAPTOP', 'DELL', 'VOSTRO', NULL, 'NT2020MX029079', 'HC50PG3', NULL, '/responsiva/files/Fotos/nom-d-hc50pg3-07-l_2025-04-01_181545.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'inactivo'),
(61, 'DESKTOP', 'DELL', 'VOSTRO', NULL, '11289794007', '56PNGT3', '/responsiva/files/Facturas/aaa1ec07-6afd-42e9-a835-54f1cfde52f71000000000xx0_2025-04-08_204229.pdf', '/responsiva/files/Fotos/nom-d-56pngt3-13-d_2025-04-01_182427.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(62, 'DESKTOP', 'DELL', 'OPTIPLEX 7050', NULL, '420560071850', 'JBJ8KQ2', NULL, '/responsiva/files/Fotos/nom-d-jbj3kq2-04-d_2025-04-01_182956.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(63, 'DESKTOP', 'DELL', 'VOSTRO', NULL, '15582892503', '75PNGT3', '/responsiva/files/Facturas/db017bdc-1080-4472-b538-524ed73a0cf21000000000xx0_2025-04-08_204754.pdf', '/responsiva/files/Fotos/nom-d-75pngt3-12-d_2025-04-01_182456.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(64, 'Laptop', 'LENOVO', 'L14', NULL, '20X2-S2A300', 'PF-3DHJD3', '/responsiva/files/Facturas/abe4b758-9fbe-f84b-8e39-f49aee682be71000000000xx0_2025-04-08_205116.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(65, 'DESKTOP', 'DELL', 'OPTIPLEX 7050', NULL, '36131121290', '5NFN282', '/responsiva/files/Facturas/0ab28170-20ba-464b-b953-d850c8c1f8ac1000000000xx0_2025-04-08_205457.pdf', '/responsiva/files/Fotos/nom-d-5nfn282-07-d_2025-04-01_182103.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(66, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', NULL, '16563477638', '7LXG752', NULL, '/responsiva/files/Fotos/nom-d-7lxgt52-03-d_2025-04-01_182234.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(67, 'LAPTOP', 'DELL', 'VOSTRO ', NULL, '33447630695', 'FD5SNS3', '/responsiva/files/Facturas/aaa15458-3bdc-4b27-9867-52d7cfe29e301000000000xx0_2025-04-08_205859.pdf', '/responsiva/files/Fotos/nom-l-fd5sns3-04-l_2025-04-01_181612.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(68, 'DESKTOP', 'DELL', 'OPTIPLEX 3090', NULL, '3021204999', '1DYQWP3', NULL, '/responsiva/files/Fotos/nom-d-1dycwp3-14-d_2025-04-01_181815.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(69, 'LAPTOP', 'LENOVO', 'THINKPAD', NULL, 'PF4NDYOL', 'TP00149A', '/responsiva/files/Facturas/0d8aae90-9598-4383-9b05-a1ce205f59091000000000xx0_2025-04-08_232817.pdf', NULL, 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(70, 'LAPTOP', 'DELL', 'LATITUD 5440', NULL, '32982029643', 'F5GNCY3', '/responsiva/files/Facturas/767e0298-07ee-462c-ae72-f79a144da1141000000000xx0_2025-04-08_212410.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(71, 'DESKTOP', 'DELL', 'DELL VOSTRO', NULL, '9347882591', '8VZ89R3', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_152904.pdf', '/responsiva/files/Fotos/nom-d-8vz89r3-02-d_2025-04-01_182330.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(72, 'LAPTOP', 'LENOVO', 'LENOVO THINKPAD E14', NULL, 'PF4C2X6X', '21E4-S09800', '/responsiva/files/Facturas/6cb29226-9aae-4a46-903d-9081ec22367e1000000000xx0_2025-04-08_212650.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(73, 'DESKTOP', 'NA', 'Ensamblada', NULL, 'ZMR-NOMINAS-XCASE-TB', 'ZMR-NOMINAS-XCASE-TB', '/responsiva/files/Facturas/8daf171b-9cc6-41bd-beba-d401759624701000000000xx0_2025-04-08_213108.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(74, 'LAPTOP', 'LENOVO', 'LENOVO THINKPAD E14', NULL, 'PF4MAHFB', '21JS000HLM', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(75, 'LAPTOP', 'DELL', 'DELL VOSTRO', NULL, 'FML5XN2', 'FML5XN2', NULL, '/responsiva/files/Fotos/atm-d-fml5xn2-03-l_2025-04-01_185957.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(76, 'LAPTOP', 'DELL', 'DELL INSPIRON', NULL, '27352908003', 'CKD7QW3', '/responsiva/files/Facturas/10ea20a9-4ed8-4e73-9ec2-2f887919b0ea1000000000xx0_2025-04-08_202623.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(77, 'LAPTOP', 'LENOVO', 'LENOVO THINKBOOK', NULL, '21KH00F5LM', 'PW0BMB81', '/responsiva/files/Facturas/3fbeeb7a-b8b0-46fb-a356-81fb0f79bf831000000000xx0_2025-04-08_213540.pdf', NULL, 'Bayas del Centro', 'BCEMOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(78, 'DESKTOP', 'DELL', 'VOSTRO 220S', NULL, '5145036373', 'C2T1V52', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_152917.pdf', '/responsiva/files/Fotos/cda-d-c2t1v52-02-d_2025-04-01_184738.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(79, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '25FX5L2', '25FX5L2', NULL, '/responsiva/files/Fotos/cda-d-25fx5l2-01-l_2025-04-01_183854.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(80, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '29858783497', '7CH97J2', NULL, '/responsiva/files/Fotos/cda-d-7ch9tj2-13-l_2025-04-01_183819.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(81, 'LAPTOP', 'DELL', 'DELL VOSTRO', NULL, '6PGGDW3', '6PGGDW3', NULL, '/responsiva/files/Fotos/cda-d-6pggdw3-10-l_2025-04-01_183603.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(82, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', NULL, '4052060714', '1V0HQ22', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(83, 'LAPTOP', 'DELL', 'VOSTRO 13', NULL, '42390598178', 'JH29MW2', NULL, '/responsiva/files/Fotos/cda-d-jh29mw2-05-l_2025-04-01_184456.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(84, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '3495389222', '1WDK46B', NULL, '/responsiva/files/Fotos/cda-d-1wdk46b-08-l_2025-04-01_183525.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(85, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '42331576322', 'JJ3Y5L2', NULL, '/responsiva/files/Fotos/cda-d-jj3y5l2-03-l_2025-04-01_184523.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(86, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '2647083049', 'C5S1RJ2', NULL, '/responsiva/files/Fotos/cda-d-c5s1j2-07-l_2025-04-01_184103.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(87, 'LAPTOP', 'DELL', 'DELL VOSTRO', NULL, '6ZWW362', '6ZWW362', NULL, '/responsiva/files/Fotos/cda-d-6zw362-06-l_2025-04-01_183648.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(88, 'LAPTOP', 'DELL', 'VOSTRO14', NULL, 'CN64P03', 'CN64P03', NULL, '/responsiva/files/Fotos/cda-d-cn64p03-02-l_2025-04-01_184130.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(89, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', NULL, '7266790550', '3C6GJH2', NULL, '/responsiva/files/Fotos/cda-d-3c6gjh2-03-d_2025-04-01_184704.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(90, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '9157P03', '9157P03', NULL, '/responsiva/files/Fotos/cda-d-9157p03-11-l_2025-04-01_183937.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(91, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', NULL, 'CL8FYJZ', 'CL8FYJZ', NULL, '/responsiva/files/Fotos/cda-d-cl8fyjz-04-d_2025-04-01_184809.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(92, 'LAPTOP', 'DELL', 'VOSTRO 13', NULL, 'DNLFWN2', 'DNLFWN2', NULL, '/responsiva/files/Fotos/cda-d-dnlfwn2-12-l_2025-04-01_184205.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(93, 'LAPTOP', 'LENOVO', 'NA', NULL, 'TP00121A', 'TP00121A', NULL, '/responsiva/files/Fotos/cda-l-tp00121a-09-l_2025-04-01_184607.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(94, 'DESKTOP', 'DELL', 'VOSTRO 220', NULL, '25549195897', 'BQJBXQ1', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153023.pdf', '/responsiva/files/Fotos/romero-d-bqjbxq1-01-d_2025-04-01_185227.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(95, 'LAPTOP', 'DELL', 'inspiron', NULL, '38339686010', 'HM2GJ22', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(96, 'Desktop', 'DELL', 'OPTIPLEX ', NULL, '7271782742', '4WQLR52', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(97, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '6286811870', 'N/A', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(98, 'DESKTOP', 'DELL', 'VOSTRO 220', NULL, '27303968449', 'CJK25W1', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153151.pdf', '/responsiva/files/Fotos/oda-d-cjk2sw1-01-d_2025-04-01_184933.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(99, 'DESKTOP', 'HP', 'N/A', NULL, '8CG8502MRN', 'N/A', NULL, '/responsiva/files/Fotos/oda-h-8cg8502mrn-02-d_2025-04-01_185048.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(100, 'LAPTOP', 'DELL', 'VOSTRO', NULL, '2914306131', '1C73P03', NULL, '/responsiva/files/Fotos/zapote-d-1c73p03-02-l_2025-04-01_185355.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(101, 'Laptop', 'DELL', 'VOSTRO 3458', NULL, '8329431314', '3TR4MC2', NULL, '/responsiva/files/Fotos/whatsapp-image-2025-05-07-at-122323-pm_2025-05-26_200409.jpeg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(102, 'DESKTOP', 'HP', 'NA', NULL, '8cg90149j5', 'NA', NULL, '/responsiva/files/Fotos/ario-h-8cg90149j5-01-d_2025-04-01_183444.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(103, 'LAPTOP', 'DELL', 'NA', NULL, '7839365438', '3LNCT32', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(105, 'DESKTOP', 'DELL', 'VOSTRO 260', NULL, '7843742713', '3LPYMM1', '/responsiva/files/Facturas/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153219.pdf', '/responsiva/files/Fotos/loma-d-3lpymm1-01-d_2025-04-01_184852.jpg', 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(106, 'DESKTOP', 'DELL', 'OPTIPLEX ', NULL, '88HBJ13', '88HBJ13', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(107, 'DESKTOP', 'DELL', 'OPTIPLEX 7030', NULL, 'CLN9YJ2', 'CLN9YJ2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(108, 'DESKTOP', 'DELL', 'VOSTRO 7050', NULL, '3C9FJH2', '3C9FJH2', NULL, '/responsiva/files/Fotos/211_2025-04-01_194440.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(109, 'DESKTOP', 'DELL', 'OPTIPLEX 7050', NULL, 'CS87GQ2', 'CS87GQ2', NULL, '/responsiva/files/Fotos/whatsapp-image-2025-04-01-at-123743-pm_2025-05-26_200647.jpeg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(110, 'DESKTOP', 'DELL', 'optiplex 7050', NULL, '209XFK2', '209XFK2', NULL, '/responsiva/files/Fotos/209_2025-04-01_194248.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(111, 'DESKTOP', 'DELL', 'OPTIPLEX 3040', NULL, 'G79HHSD2', 'G79HHSD2', NULL, '/responsiva/files/Fotos/atm-d-g79hsd2-02-d_2025-04-01_190606.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(112, 'LAPTOP', 'DELL', 'VOSTRO 14', NULL, '4NT2BL2', '4NT2BL2', NULL, '/responsiva/files/Fotos/atm-d-4nt2bl2-02-l_2025-04-01_185747.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(113, 'LAPTOP', 'DELL', 'INSPIRON 15 3000', NULL, '12D5PH3', '12D5PH3', NULL, '/responsiva/files/Fotos/atm-d-12d5ph3-09-l_2025-04-01_185906.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(114, 'LAPTOP', 'DELL', 'NA', NULL, '57FCHK3', '57FCHK3', '/responsiva/files/Facturas/aaa1e682-c5df-4e45-bc62-5828f854331a_2025-04-09_191801.pdf', '/responsiva/files/Fotos/atm-d-57fchk3-08-l_2025-04-01_185936.jpg', 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(115, 'LAPTOP', 'DELL', 'INSPIRON 15', NULL, '7LKBJ22', '7LKBJ22', NULL, '/responsiva/files/Fotos/atm-d-7lkbj22-04-l_2025-04-01_185823.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(116, 'LAPTOP', 'DELL', 'VOSTRO', NULL, 'HBHG2F', 'HBHG2F', NULL, '/responsiva/files/Fotos/atm-d-hbhg2f2-05-l_2025-04-01_190118.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(117, 'LAPTOP', 'LENOVO ', 'L14', NULL, 'PF3DHR5S', 'PF3DHR5S', NULL, '/responsiva/files/Fotos/atm-l-pf3dhr5s-01-l_2025-04-01_190343.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(118, 'DESKTOP', 'DELL', 'OPTIPLEX 3020', NULL, '7LBV9W', '7LBV9W', NULL, '/responsiva/files/Fotos/atm-d-7lbv9w2-01-d_2025-04-01_190439.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'inactivo'),
(119, 'LAPTOP', 'DELL', 'NA', NULL, '9Y1DJK3', '9Y1DJK3', '/responsiva/files/Facturas/aaa1e682-c5df-4e45-bc62-5828f854331a_2025-04-09_191834.pdf', '/responsiva/files/Fotos/atm-d-9y1djk3-07-l_2025-04-01_185843.jpg', 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(120, 'LAPTOP', 'LENOVO ', 'E14', NULL, 'PF4QSN0R', 'PF4QSN0R', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(121, 'LAPTOP', 'DELL', 'VOSTRO 3515', NULL, 'JK3SNS3', 'JK3SNS3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(122, 'IMPRESORA', 'HP', 'MFP E62655', NULL, '33620681', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(123, 'IMPRESORA', 'BROTHER', 'DCP-T300', NULL, 'V64049B7H186186', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(124, 'IMPRESORA', 'BROTHER', 'DCP-T500W', NULL, 'U64050F5H824211', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(125, 'IMPRESORA', 'BROTHER', 'DCP-T520W', NULL, 'U66053M0H192056', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(126, 'IMPRESORA', 'BROTHER', 'DCP-L5600DN', NULL, 'U66654H3N154204', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(127, 'IMPRESORA', 'RICOH', '5200', NULL, 'C86031523', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(128, 'IMPRESORA', 'BROTHER', 'MFC-T800W', NULL, 'U64052H5H988429-1', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(129, 'IMPRESORA', 'DATACARD', 'CD869', NULL, 'R-41005657', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(130, 'IMPRESORA', 'RICOH', '5210', NULL, 'NA-1', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(131, 'IMPRESORA', 'BROTHER', 'DCP-L5660DN', NULL, 'U66654G3N132021', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(132, 'ESCANER', 'HP ', 'SCANJET HP PRO 3000 S2', NULL, 'NA-2', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(133, 'ESCANER', 'HP', 'ESCANER HP SCANJET PRO 2000 S2', NULL, 'NA-3', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(134, 'IMPRESORA', 'BROTHER', 'MFC-L5900DW', NULL, 'U64052H5H988429-2', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(135, 'IMPRESORA', 'BROTHER', 'HL-1212W', NULL, 'NA-4', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(136, 'IMPRESORA', 'BROTHER', 'DCPT-520W', NULL, 'U66053M0H192020', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(137, 'IMPRESORA', 'BROTHER', 'DCP-T520W', NULL, 'U6605M0H192061', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(138, 'IMPRESORA', 'HP', 'M428FDW', NULL, 'CNDRQ7D3SZ', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(139, 'IMPRESORA', 'BROTHER', 'T520W', NULL, 'NA-6', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(140, 'IMPRESORA', 'HP', 'MFPM428DW', NULL, 'CNDRQ7R0NY', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(141, 'IMPRESORA', 'BROTHER', 'DCP-T510W', NULL, 'U65052C8H380114', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(142, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', NULL, 'V63980E8N4833054', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(143, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', NULL, 'U63980A8N345511', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(144, 'IMPRESORA', 'HP', 'MFPM428DW', NULL, 'CNDRQ7R0NC', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(145, 'IMPRESORA', 'BROTHER', 'HL-1212W', NULL, 'U63982D0N607036', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(146, 'IMPRESORA', 'SAMSUNG', 'ML-1915', NULL, 'Z2LDBKE2500512V', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(147, 'IMPRESORA', 'BOTHER', 'DCP-1617NW', NULL, 'U63980C9N941250', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(148, 'IMPRESORA', 'BROTHER', 'MFC-L5900DW', NULL, 'U64203K2N175312', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(149, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', NULL, 'U63980A345511', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(150, 'IMPRESORA', 'HP', 'MFPE52645', NULL, 'NA-5', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(151, 'IMPRESORA', 'BROTHER', 'MFC-L5900DW', NULL, 'CNB6H871GY', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', '\0d\0i\0s\0p\0o\0n\0i\0b\0l\0e'),
(153, 'Laptop', 'Lenovo', 'L15', NULL, 'PF39QDJY', '20U4S86R00', '/responsiva/files/Facturas/aaa133ac-56bb-495a-ab39-ab977960c2551000000000xx0_2025-04-08_213438.pdf', NULL, 'Moras Finas', 'MFIMOAA /Oficinas Michoacan', NULL, NULL, '2025-03-31 22:33:32', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(154, 'Laptop', 'LENOVO', 'THINKPAD L15', NULL, 'PF2LC2V3', 'PF2LC2V3', '/responsiva/files/Facturas/aaa1117a-402f-4e38-bda8-a80e335890011000000000xx0_2025-04-08_230907.pdf', NULL, 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', NULL, NULL, '2025-04-08 23:02:46', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(155, 'Laptop', 'LENOVO', 'THINKPAD L15', NULL, 'PF4NDHKT', 'PF4NDHKT', '/responsiva/files/Facturas/aaa1117a-402f-4e38-bda8-a80e335890011000000000xx0_2025-04-08_231230.pdf', NULL, 'Bioagricultura', 'BIOJOAA  /Oficinas Michoacan', NULL, NULL, '2025-04-08 23:11:03', '\0a\0s\0i\0g\0n\0a\0d\0o'),
(163, 'Desktop', 'NA', 'Ensamblada', NULL, 'NOM-E-ENSAMBLADA2-18-D', 'NOM-E-ENSAMBLADA2-18-D', NULL, NULL, NULL, '', NULL, NULL, '2025-05-05 18:42:34', 'asignado'),
(164, 'Desktop', 'DELL', 'OPTIPLEX', NULL, '4373506946', '20BVFK2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-06 19:23:01', 'asignado'),
(165, 'Laptop', 'DELL', 'VOSTRO', NULL, '19655984199', '912NYH3', NULL, NULL, NULL, '', NULL, NULL, '2025-05-06 21:00:51', 'asignado'),
(167, 'Laptop', 'DELL', 'VOSTRO 3400', NULL, '4727628579', '266PHK3', NULL, NULL, NULL, '', NULL, NULL, '2025-05-06 22:39:24', 'disponible'),
(168, 'Laptop', 'DELL', 'VOSTRO 3400', NULL, '33628827747', 'GF5QHK3', NULL, NULL, NULL, '', NULL, NULL, '2025-05-06 23:15:32', 'disponible'),
(169, 'Laptop', 'DELL', 'VOSTRO', NULL, '42331576322', 'JG34LC2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-07 19:19:09', 'disponible'),
(171, 'Desktop', 'dell', 'Optiplex 3060', NULL, '4121030918', '1W5J2T2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:04:56', 'asignado'),
(172, 'Laptop', 'DELL', 'VOSTRO 14', NULL, '2255785958', '11B1BL2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:06:33', 'asignado'),
(173, 'Laptop', 'DELL', 'VOSTRO 14', NULL, '37833368775', 'HD5KZTJ', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:08:41', 'disponible'),
(174, 'Laptop', 'DELL', 'Inspiron', NULL, '32661632054', 'F05W4L2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:15:46', 'asignado'),
(175, 'Laptop', 'dell', 'Vostro 14', NULL, '6Y478F', '6Y478F', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:17:28', 'asignado'),
(178, 'Laptop', 'DELL', 'VOSTRO 3090', NULL, '19660264275', '9157P03', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:20:51', 'disponible'),
(180, 'Laptop', 'DELL', 'Vostro', NULL, '37726643126', 'HBXGW52', NULL, NULL, NULL, '', NULL, NULL, '2025-05-09 23:22:40', 'disponible'),
(182, 'Desktop', 'DELL', 'OPTIPLEX 7040', NULL, '12284201090', '5N5P282', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 17:15:34', 'asignado'),
(183, 'Desktop', 'DELL', 'OPTIPLEX 7050', NULL, '42050930150', 'JBG1DD2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 17:17:42', 'asignado'),
(184, 'Desktop', 'DELL', 'OPTIPLEX', NULL, '9973688582', '4KY2RD2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 17:27:33', 'asignado'),
(185, 'Desktop', 'DELL', 'OPTIPLEX', NULL, '7865640074', '3M2ZYQ2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 17:28:32', 'disponible'),
(186, 'Desktop', 'ENSAMBLADA', 'NA', NULL, '462276028185', '462276028185', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 19:14:19', 'asignado'),
(187, 'Desktop', 'DELL', 'OPTIPLEX', NULL, '2316357158', 'C382V52', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 19:18:21', 'asignado'),
(188, 'Desktop', 'ENSAMBLADA', 'NA', NULL, '462276028177', '462276028177', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 19:19:16', 'asignado'),
(189, 'Laptop', 'DELL', 'INSPIRON', NULL, '27741988298', 'CQSV362', NULL, NULL, NULL, '', NULL, NULL, '2025-05-16 21:15:04', 'reparacion'),
(190, 'Laptop', 'DELL', 'VOSTRO 14', NULL, '36012923534', 'GJL5XN2', NULL, NULL, NULL, '', NULL, NULL, '2025-05-30 14:58:56', 'asignado'),
(191, 'Laptop', 'HP', 'HP 14', NULL, '5CG92462SW', '5CG92462SW', NULL, NULL, NULL, '', NULL, NULL, '2025-06-02 19:22:07', 'asignado'),
(192, 'Laptop', 'LENOVO', 'THINKPAD L14', NULL, 'PF-2LBJQC', '20D2-S85G00', NULL, NULL, NULL, '', NULL, NULL, '2025-06-02 19:32:07', 'disponible'),
(193, 'Desktop', 'DELL', '3060', NULL, '27405359246', 'CL8FYJ2', NULL, NULL, NULL, '', NULL, NULL, '2025-07-10 20:03:51', 'asignado'),
(194, 'Laptop', 'LENOVO', 'L15', NULL, 'PF-35L8C0', '20U4-S53400', NULL, NULL, NULL, '', NULL, NULL, '2025-07-17 13:50:39', 'asignado'),
(196, 'Laptop', 'DELL', 'VOSTRO 3490', NULL, '94PSP03', '19876234899', NULL, NULL, NULL, '', NULL, NULL, '2025-07-31 16:24:16', 'asignado'),
(197, 'Desktop', 'DELL', 'Optiplex 9020', NULL, '39099386882', 'HYMRK02', NULL, NULL, NULL, '', NULL, NULL, '2025-08-18 18:10:39', 'disponible'),
(198, 'Desktop', 'DELL', 'Optiplex', NULL, '7505039090', '3G4B182', NULL, NULL, NULL, '', NULL, NULL, '2025-11-10 21:14:45', 'disponible'),
(199, 'Laptop', 'DELL', 'XPS', NULL, '32940334839', 'F4RTP13', NULL, NULL, NULL, '', NULL, NULL, '2026-01-05 18:12:06', 'asignado'),
(200, 'Desktop', 'X CASE', 'ENSAMBLADA', NULL, 'NOM-E-ENSAMBLADA3', 'NOM-E-ENSAMBLADA3', NULL, NULL, NULL, '', NULL, NULL, '2026-02-12 19:10:31', 'disponible'),
(201, 'Laptop', 'Dell', 'Vostro', NULL, '43300201790', 'JW3TLIJ2', NULL, NULL, NULL, '', NULL, NULL, '2026-02-19 15:08:14', 'asignado');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estadousuarios`
--

CREATE TABLE `estadousuarios` (
  `idEstado` int(11) NOT NULL,
  `nombreEstado` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish2_ci;

--
-- Volcado de datos para la tabla `estadousuarios`
--

INSERT INTO `estadousuarios` (`idEstado`, `nombreEstado`) VALUES
(1, 'Cambio'),
(2, 'Mantenimiento'),
(3, 'Asignado'),
(4, 'Inactivo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_equipo`
--

CREATE TABLE `historial_equipo` (
  `id` bigint(20) NOT NULL,
  `id_equipo` bigint(20) NOT NULL,
  `estado` text CHARACTER SET utf8 COLLATE utf8_spanish2_ci NOT NULL,
  `fechaRegistro` timestamp NOT NULL DEFAULT current_timestamp(),
  `motivo` text CHARACTER SET utf8 COLLATE utf8_spanish2_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Volcado de datos para la tabla `historial_equipo`
--

INSERT INTO `historial_equipo` (`id`, `id_equipo`, `estado`, `fechaRegistro`, `motivo`) VALUES
(21, 13, 'inactivo', '2025-05-05 18:37:39', 'El equipo no funciona'),
(22, 163, 'Registro Equipo', '2025-05-05 18:42:34', 'Alta Equipo'),
(23, 60, 'inactivo', '2025-05-05 19:50:06', 'El equipo no funciona'),
(24, 164, 'Registro Equipo', '2025-05-06 19:23:01', 'Alta Equipo'),
(25, 165, 'Registro Equipo', '2025-05-06 21:00:51', 'Alta Equipo'),
(26, 166, 'Registro Equipo', '2025-05-06 22:12:53', 'Alta Equipo'),
(27, 167, 'Registro Equipo', '2025-05-06 22:39:24', 'Alta Equipo'),
(28, 168, 'Registro Equipo', '2025-05-06 23:15:32', 'Alta Equipo'),
(29, 169, 'Registro Equipo', '2025-05-07 19:19:09', 'Alta Equipo'),
(30, 170, 'Registro Equipo', '2025-05-09 23:02:57', 'Alta Equipo'),
(31, 171, 'Registro Equipo', '2025-05-09 23:04:56', 'Alta Equipo'),
(32, 172, 'Registro Equipo', '2025-05-09 23:06:33', 'Alta Equipo'),
(33, 173, 'Registro Equipo', '2025-05-09 23:08:41', 'Alta Equipo'),
(34, 174, 'Registro Equipo', '2025-05-09 23:15:46', 'Alta Equipo'),
(35, 175, 'Registro Equipo', '2025-05-09 23:17:28', 'Alta Equipo'),
(36, 176, 'Registro Equipo', '2025-05-09 23:18:04', 'Alta Equipo'),
(37, 177, 'Registro Equipo', '2025-05-09 23:18:45', 'Alta Equipo'),
(38, 178, 'Registro Equipo', '2025-05-09 23:20:51', 'Alta Equipo'),
(39, 179, 'Registro Equipo', '2025-05-09 23:21:40', 'Alta Equipo'),
(40, 180, 'Registro Equipo', '2025-05-09 23:22:40', 'Alta Equipo'),
(41, 181, 'Registro Equipo', '2025-05-12 22:46:59', 'Alta Equipo'),
(42, 182, 'Registro Equipo', '2025-05-16 17:15:34', 'Alta Equipo'),
(43, 183, 'Registro Equipo', '2025-05-16 17:17:42', 'Alta Equipo'),
(44, 184, 'Registro Equipo', '2025-05-16 17:27:33', 'Alta Equipo'),
(45, 185, 'Registro Equipo', '2025-05-16 17:28:32', 'Alta Equipo'),
(46, 186, 'Registro Equipo', '2025-05-16 19:14:19', 'Alta Equipo'),
(47, 187, 'Registro Equipo', '2025-05-16 19:18:21', 'Alta Equipo'),
(48, 188, 'Registro Equipo', '2025-05-16 19:19:16', 'Alta Equipo'),
(49, 189, 'Registro Equipo', '2025-05-16 21:15:04', 'Alta Equipo'),
(50, 190, 'Registro Equipo', '2025-05-30 14:58:56', 'Alta Equipo'),
(51, 118, 'inactivo', '2025-05-30 15:06:49', 'DAÑO POR HUMEDAD COMPUTADORA DE ANA ROSA ATM'),
(52, 189, 'reparacion', '2025-05-30 15:11:15', 'COMPUTADORA DAÑADA, PEDIENTE POR REVISAR'),
(53, 191, 'Registro Equipo', '2025-06-02 19:22:07', 'Alta Equipo'),
(54, 192, 'Registro Equipo', '2025-06-02 19:32:07', 'Alta Equipo'),
(55, 193, 'Registro Equipo', '2025-07-10 20:03:51', 'Alta Equipo'),
(56, 194, 'Registro Equipo', '2025-07-17 13:50:39', 'Alta Equipo'),
(57, 195, 'Registro Equipo', '2025-07-28 19:21:00', 'Alta Equipo'),
(58, 196, 'Registro Equipo', '2025-07-31 16:24:16', 'Alta Equipo'),
(59, 197, 'Registro Equipo', '2025-08-18 18:10:39', 'Alta Equipo'),
(60, 198, 'Registro Equipo', '2025-11-10 21:14:45', 'Alta Equipo'),
(61, 199, 'Registro Equipo', '2026-01-05 18:12:06', 'Alta Equipo'),
(62, 200, 'Registro Equipo', '2026-02-12 19:10:31', 'Alta Equipo'),
(63, 201, 'Registro Equipo', '2026-02-19 15:08:14', 'Alta Equipo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `login`
--

CREATE TABLE `login` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `contrasena` varchar(250) NOT NULL,
  `rol` varchar(25) NOT NULL,
  `status` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=ucs2 COLLATE=ucs2_spanish2_ci;

--
-- Volcado de datos para la tabla `login`
--

INSERT INTO `login` (`id`, `nombre`, `usuario`, `contrasena`, `rol`, `status`) VALUES
(1, 'Eduardo Daniel Zaragoza Alvarez', 'E9414', 'A12345678a.', 'Administrador', 1),
(2, 'jesus Ramirez', 'jRamirez', 'A12345678a.', 'Administrador', 1),
(3, 'jesus Cuadra', 'Jcuadra', 'A12345678a.', 'Administrador', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` bigint(20) NOT NULL,
  `empleado_id` varchar(11) NOT NULL,
  `nombre` text NOT NULL,
  `apellido_paterno` text NOT NULL,
  `apellido_materno` text NOT NULL,
  `departamento` text NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'disponible'
) ENGINE=InnoDB DEFAULT CHARSET=ucs2 COLLATE=ucs2_spanish2_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `empleado_id`, `nombre`, `apellido_paterno`, `apellido_materno`, `departamento`, `estado`) VALUES
(3, 'E9208', 'Yessica Elena', 'Ayala', 'Pedroza', 'Cuentas por pagar', 'disponible'),
(4, 'E9010', 'Marisela', 'Andrade', 'Fernandez', 'Gte. admon y finanzas', 'asignado'),
(5, 'E9066', 'Carmen Dolores', 'Cervantes', 'Cazarez', 'Jefe de Contabilidad', 'asignado'),
(6, 'E9421', 'Laura Gisela', 'Molina', 'Gallardo', 'Auxiliar cuentas por pagar', 'disponible'),
(7, 'E9157', 'Jesus Eric', 'Lopez', 'Chavez', 'Encargado contador Fiscal', 'asignado'),
(8, 'E9289', 'Judith', 'Cano', 'Gomez', 'Encargado contador Finanzas', 'asignado'),
(9, 'E9487', 'Luis ngel', 'Ortega', 'Aviña', 'Responsable fiscal', 'asignado'),
(10, 'E9138', 'Maria Soledad', 'Villanueva', 'Sanchez', 'Responsable contador finanzas', 'asignado'),
(11, 'E9222', 'Isabel Guadalupe', 'Zamora', 'Ramirez', 'Encargada de costos y presupuestos', 'asignado'),
(79, 'E9008', 'Maria de Lourdes', 'Sandoval', 'Martinez', 'Jefa de cuentas por pagar', 'asignado'),
(80, 'E9151', 'Pablo', 'Cruz', 'Sepulveda', 'auxiliar de compras', 'asignado'),
(81, 'E9022', 'Maria Ines', 'Reyes', 'Manzo', 'Encargada de compras operativas', 'asignado'),
(82, 'E9007', 'Gabriela', 'Alvarez', 'Briseño', 'Encargada de asignación de pagos', 'asignado'),
(83, 'E9178', 'Karla Lizet', 'Pulido', 'Sanchez', 'Auxiliar Juridico', 'disponible'),
(84, 'E9415', 'Angelica Maria', 'Gonzalez', 'Ruiz', 'Auxiliar Fiscal', 'asignado'),
(85, 'E9034', 'Salvador', 'Cuevas', 'Ruiz', 'Jefe de Jurídico', 'asignado'),
(86, 'E9001', 'Mariela Margarita', 'Verduzco', 'Garcia', 'Subdireccion administrativa', 'asignado'),
(87, 'E0002', 'Luis', 'Garcia', 'Arroyo', 'Dirección general', 'asignado'),
(88, 'E9023', 'Mayra Elizabeth', 'Sepulveda', 'Vargas', 'Asistente administrativa', 'asignado'),
(89, 'E9225', 'Janett', 'Medina', 'Mendez', 'Gerente general', 'asignado'),
(90, 'E9251', 'Monica Paulina', 'Rodriguez', 'Onofre', 'Auxiliar cuentas por pagar', 'asignado'),
(91, 'E9028', 'Marisela', 'Agredano', 'Rocha', 'Auxiliar de devoluciones y compensaciones', 'asignado'),
(92, 'E9314', 'Lydia', 'LLamas', 'Peña', 'Auxiliar cuentas por pagar', 'asignado'),
(93, 'E9313', 'Ana Lilia', 'Cortez', 'Aldaz', 'Auxiliar cuentas por pagar', 'asignado'),
(94, 'E9310', 'Emmanuel', 'Villanueva', 'Ochoa', 'Auxiliar contable', 'activo'),
(95, 'E9491', 'Jorge Alejandro', 'Barrera', 'Mendez', 'Responsable de devoluciones y compensaciones', 'activo'),
(96, 'E9425', 'Alejandra', 'Damian', 'Avalos', 'Auxiliar contable', 'asignado'),
(97, 'E9419', 'Rosa Maria', 'Mota', 'Nolasco', 'Auxiliar cuentas por cobrar', 'asignado'),
(98, 'E9413', 'Rafael', 'Ventura', 'Herrera', 'Auxiliar cuentas por pagar', 'asignado'),
(99, 'E9312', 'Cindy Adriana', 'Palomera', 'Ramirez', 'Encargada de compras administrativas', 'asignado'),
(100, 'E9442', 'Guillermina', 'Oseguera', 'Meza', 'auxiliar de compras', 'asignado'),
(101, 'E9323', 'Alexandra', 'Montañez', 'Zamora', 'Auxiliar de devoluciones y compensaciones', 'activo'),
(102, 'E9454', 'Katia Paulina', 'Leon', 'Garcia', 'Encargada de Activos fijos', 'disponible'),
(103, 'E9462', 'Analia', 'Mendez', 'Casillas', 'Auxiliar cuentas por pagar', 'asignado'),
(104, 'E9463', 'Marco Uriel', 'Magaña', 'Valencia', 'Responsable cuentas por cobrar', 'disponible'),
(105, 'E9295', 'Carlos Alberto', 'Infante', 'Santos', 'Responsable de partes relacionadas', 'asignado'),
(106, 'E9496', 'Luis Alberto', 'Fernandez', 'Cortez', 'Auxiliar Juridico', 'asignado'),
(107, 'E9417', 'Erika josheline', 'Arevalos', 'Valdes', 'auxiliar de compras', 'asignado'),
(108, 'E9475', 'Jose Alejandro', 'Figueroa', 'Alcantar', 'Auxiliar Fiscal', 'asignado'),
(109, 'E9501', 'Jesus Fernando', 'Gaona', 'Orozco', 'Auxiliar Fiscal', 'disponible'),
(110, 'E9550', 'Paulina Edith', 'Bravo', 'Contreras', 'Auxiliar de devoluciones y compensaciones', 'disponible'),
(111, 'E9254', 'Laura Elena', 'Zarco', 'Servin', 'Encargada de nomina Michoacan', 'asignado'),
(112, 'E9476', 'Cesar Alejandro', 'Morales', 'Calderon', 'Nominista', 'disponible'),
(113, 'E9550', 'Paulina', 'Zavala', 'Callado', 'Nominista', 'disponible'),
(114, 'E9410', 'Ana Isabel', 'Gonzalez', 'Vega', 'Auxiliar de nomina administrativa', 'asignado'),
(115, 'E9352', 'Esperanza', 'Asencio', 'Munguia', 'Nominista', 'asignado'),
(116, 'E9013', 'Veronica', 'Lara', 'Garcia', 'Encargada de nomina fiscal', 'asignado'),
(117, 'E9285', 'Jose Manuel', 'Olvera', 'Guerra', 'Auditor', 'asignado'),
(118, 'E9009', 'Alfredo', 'Avila', 'Laderos', 'Director comercial', 'asignado'),
(119, 'E9490', 'Jonathan Uriel', 'Verduzco', 'Juarez', 'Encargado de Reclutamiento', 'disponible'),
(120, 'E9003', 'Estrella', 'Yerena', 'Torres', 'Jefa de nominas', 'disponible'),
(121, 'E9044', 'Cintya Lorena', 'Aguiñoga', 'Bravo', 'Nominista', 'asignado'),
(122, 'E9436', 'Miguel Adrian', 'Moctezuma', 'Rodriguez', 'Nominista de timbrado', 'asignado'),
(123, 'E9021', 'Alondra Guadalupe', 'Escamilla', 'Gomez', 'Nominista', 'asignado'),
(124, 'E9441', 'Arnulfo', 'Hernandez', 'Maldonado', 'Encargado de Transportes', 'asignado'),
(125, 'E9411', 'Dulce Maria', 'Perez', 'Villalobos', 'Nominista de timbrado', 'asignado'),
(126, 'E9242', 'Yerania', 'Mejia', 'Lupian', 'Nominista de timbrado', 'disponible'),
(127, 'E9243', 'Elizabeth', 'Cortes', 'Estrada', 'Nominista de timbrado', 'asignado'),
(128, 'E9451', 'Hiroshima', 'Viveros', 'Mederos', 'Nominista de timbrado', 'asignado'),
(129, 'E9437', 'Itzel', 'Chavez', 'Juarez', 'Nominista', 'asignado'),
(130, 'E9258', 'Maria del Carmen', 'Valdez', 'Magaña', 'Nominista de timbrado', 'activo'),
(131, 'E9308', 'Melissa', 'Diaz', 'Gonzalez', 'Auxiliar de sistemas', 'asignado'),
(132, 'E9276', 'Paola Ivonne', 'Ponce', 'Guillen', 'Nominista', 'asignado'),
(133, 'E9241', 'Sergio Antonio', 'Leon', 'Herrera', 'Nominista', 'asignado'),
(134, 'E9303', 'Maricarmen', 'Hernandez', 'Espinoza', 'Auxiliar de banca', 'asignado'),
(135, 'E9302', 'Raquel Olga', 'Fajardo', 'Alarcon', 'Nominista de timbrado', 'disponible'),
(136, 'E9316', 'Sandra Lucia', 'Vazquez', 'Linares', 'Nominista', 'asignado'),
(137, 'E9060', 'Jesus', 'Ramirez', 'Garibay', 'Jefe TI', 'asignado'),
(138, 'E9292', 'Oscar Alberto', 'Sanchez', 'Garcia', 'Encargado nomina administrativa', 'disponible'),
(139, 'E9414', 'Eduardo Daniel', 'Zaragoza', 'Hermandez', 'Encargado de desarrollo', 'asignado'),
(140, 'E9456', 'Maria Fernanda', 'Ramirez', 'zavala', 'Nominista de timbrado', 'asignado'),
(141, 'E9159', 'Jesus', 'Cuadra', 'Reyes', 'Encargado soporte tecnico', 'asignado'),
(142, 'E9444', 'Sandy Maribel', 'Romero', 'Victoria', 'Jefa de RRHH', 'asignado'),
(143, 'E9257', 'Maria Asuncion', 'Martinez', 'Galvan', 'Encargada de imss y timbrado', 'disponible'),
(144, 'E9488', 'Claudia Alejandra', 'Soto', 'Ramirez', 'Gerente RRHH', 'asignado'),
(145, 'E9294', 'Jorge Luis', 'Diaz', 'Gonzalez', 'Auxiliar nominas Checador', 'asignado'),
(146, 'E9132', 'Gustavo Alfonso', 'Ramos', 'Medina', 'Auxiliar administrativo de almacén', 'disponible'),
(147, 'E9017', 'Maria Socorro', 'Romero', 'Martinez', 'Auxiliar administrativo de almacén', 'asignado'),
(148, 'E9006', 'Octavio', 'Garcia', 'Farias', 'Jefe de costos y almacenes', 'asignado'),
(149, 'E9306', 'Alondra Yanet', 'Valencia', 'Gomez', 'Auxiliar administrativo de campo', 'disponible'),
(150, 'E9478', 'Monica Teresita', 'Romero', 'Lopez', 'Gerente de inocuidad', 'disponible'),
(151, 'E9261', 'Yaneth Cristina', 'Ruiz', 'Coronado', 'Auxiliar administrativo de inocuidad', 'asignado'),
(152, 'E9301', 'Ernesto', 'Catro', 'Garcia', 'Auxiliar administrativo de inocuidad', 'disponible'),
(153, 'E9304', 'Sergio Humberto', 'Castellanos', 'Castellanos', 'Gerente de Maquinaria y transporte', 'asignado'),
(154, 'E9134', 'Miguel Eduardo', 'Alfaro', 'Garcia', 'Auxiliar administrativo', 'disponible'),
(155, 'E9262', 'Estefani', 'Cuevas', 'Reyes', 'Auxiliar administrativo de inocuidad', 'asignado'),
(156, 'E9042', 'German', 'Ubaldo', 'Cruz', 'Encargado de Purificadora y combustibles', 'disponible'),
(157, 'E9133', 'Martin Alejandro', 'Esparza', 'Tellez', 'Responsable de activos fijos', 'asignado'),
(158, 'E9459', 'Miguel', 'Bravo', 'Villafuerte', 'Responsable de seguridad laboral', 'asignado'),
(159, 'E9215', 'Luis Jaime', 'Salas', 'Hurtado', 'Encargado de Almacenes', 'activo'),
(160, 'E9070', 'Jonathan Ivan', 'Ruiz', 'Garcia', 'Auxiliar de nomina checador', 'asignado'),
(161, 'E9483', 'Jazmin', 'Garibay', 'Rodriguez', 'Auxiliar de RRHH', 'disponible'),
(162, 'E9495', 'Cecilia', 'Rodriguez', 'Trinidad', 'Auxiliar administrativo de produccion', 'asignado'),
(163, 'E9016', 'Edgar Arturo', 'Saavedra', 'Hernandez', 'Jefe de Mantenimiento', 'asignado'),
(164, 'E9214', 'Michel Alejandro', 'Gonzalez', 'Ortiz', 'Auxiliar nominas Checador', 'asignado'),
(165, 'E9104', 'Miguel Angel', 'Ramirez', 'Torres', 'Encargado de cedis', 'asignado'),
(166, 'E9120', 'Elva Abigail', 'Ortiz', 'Barba', 'Gerente de producción general', 'disponible'),
(167, 'E9428', 'Alma Lilia', 'Mateo', 'Mejia', 'Auxiliar nominas Checador', 'asignado'),
(168, 'E9553', 'Alejandra', 'Zavala', 'Muños', 'Auxiliar nominas Checador', 'disponible'),
(169, 'E9155', 'Israel', 'Cornejo', 'Madrigal', 'Auxiliar nominas Checador', 'disponible'),
(170, 'E9412', 'Luis Fernando', 'Pacheco', 'Hernadez', 'Auxiliar nominas Checador', 'disponible'),
(171, 'E9498', 'Estephany', 'Fuentes', 'Hilario', 'Auxiliar de RRHH', 'asignado'),
(172, 'E9520', 'Sagrario', 'Flores', 'Garduño', 'Responsable de cedis ahualulco', 'asignado'),
(173, 'E9461', 'Ricardo Jesus', 'Bañuelos', 'Jiménez', 'Responsable de RRHH ahualulco', 'asignado'),
(174, 'E9529', 'Maria Patricia', 'Bañuelos', 'Gonzalez', 'Nominita Ahualulco', 'asignado'),
(175, 'E9555', 'Sarai', 'Espiritu', 'Hernandez', 'Auxiliar seguridad laboral y Salud', 'disponible'),
(176, 'E9466', 'Maria Rita', 'Solorzano', 'Garcia', 'Supervisor Inocuidad', 'asignado'),
(177, 'E9503', 'Abraham', 'Garcia', 'Corona', 'Director de operaciones', 'asignado'),
(178, 'E50002', 'Miriam', 'Cruz', 'Marcial', 'Nominista', 'asignado'),
(179, 'E50275', 'Ana Gisela', 'Garcia', 'Bravo', 'Nominista', 'asignado'),
(180, 'E9137', 'Luis andres', 'Lopez', 'Contreras', 'Encargado de nomina jalisco', 'asignado'),
(181, 'E40781', 'Antonia Anai', 'Mares', 'Ramirez', 'Auxiliar nominas', 'asignado'),
(182, 'E31849', 'Dayana', 'Vargas', 'Geronimo', 'Auxiliar almacen', 'asignado'),
(183, 'E36544', 'Ana Cristina', 'Guzman', 'Montejo', 'Auxiliar nominas', 'asignado'),
(184, 'E40679', 'Ivon', 'Lopez', 'Rivas', 'Auxiliar nominas', 'asignado'),
(185, 'E39603', 'Lucero', 'Hernandez', 'Bañuelos', 'Auxiliar nominas', 'asignado'),
(187, 'E9413', 'Rafel', 'Ventura', 'Herrera', 'Responsable de costos', 'asignado'),
(189, 'E14663', 'Aurora Guadalupe', 'Hernandez', 'Gonzalez', 'Nominas', 'asignado'),
(190, 'E9439', 'Jose Luis', 'Anaya', 'Mariscal', 'Gerente de produccion frambuesa', 'asignado'),
(191, 'EPrueba', 'Empleado', 'Prueba', 'Prueba', 'TI', 'asignado'),
(192, 'E9130', 'Miguel Angel', 'Mora', 'Villa', 'Gerente de produccion', 'disponible'),
(193, 'E9300', 'Martin', 'Barbosa', 'Berrospe', 'Aux. Administrativo inocuidad', 'disponible'),
(194, 'E9557', 'Jorge Eduardo', 'Ramirez', 'Leon', 'Checador', 'asignado'),
(195, 'E9261', 'Yaneth Cristina', 'Ruiz', 'Coronado', 'Auxiliar administrativo de inocuidad', 'disponible'),
(196, 'E9556', 'America', 'Gutierrez', 'Montero', 'Auxiliar administrativo de almacén', 'asignado'),
(197, 'E41070', 'LIZBETH MARIEL', 'PEREZ', 'OCHOA', 'Auxiliar nominas', 'asignado'),
(198, 'E38220', 'ELSA PAOLA', 'RUIZ', 'ALVAREZ', 'Supervisor Inocuidad', 'asignado'),
(199, 'E9352', 'Guadalupe Esperanza', 'Gil', 'Tinoco', 'Auxiliar administrativo de inocuidad', 'asignado'),
(200, 'E9495', 'CECILIA', 'RODRIGUEZ', 'TRINIDAD', 'Auxiliar administrativo de produccion', 'disponible'),
(201, 'E9238', 'ANDREA ESTEPHANIA', 'OJEDA', 'RAZO', 'Checador', 'disponible'),
(202, 'E9440', 'KAREN ALEJANDRA', 'GONZALEZ', 'RODRIGUEZ', 'Monitoreo de plagas', 'asignado'),
(203, 'E9474', 'SALVADOR MANUEL', 'AVIÑA', 'ALVARADO', 'Checador', 'asignado'),
(204, 'E9569', 'Jessyca Yaneth', 'Mora', 'Zaragoza', 'Checador', 'disponible'),
(205, 'E9456', 'Jose Luis', 'Rodriguez', 'Torres', 'Checador', 'asignado'),
(206, 'E9542', 'RAYMUNDO', 'PASCUAL', 'SOLANO', 'Encargado RRHH Jalisco', 'asignado'),
(207, 'E9438', 'ANA ROSA', 'GUTIERREZ', 'BLANCO', 'Responsable cedis Atemajac', 'asignado'),
(208, 'E40312', 'PABLO', 'GUADALUPE', 'RODRIGUEZ', 'AUX. PARQUE VEHICULAR', 'asignado'),
(209, 'E38967', 'Nancy Esmeralda', 'Ramirez', 'Lopez', 'Aux.produccion campo', 'asignado'),
(210, 'E21404', 'VANESSA JAZMIN', 'MARES', 'BAUTISTA', 'AUX RRHH', 'asignado'),
(211, 'E09254', 'Daniel Geovanny', 'Tolentino', 'Romero', 'Checador', 'disponible'),
(212, 'E95561', 'Ernesto', 'Gutierrez', 'Navarro', 'Auxiliar nominas Checador', 'asignado'),
(213, 'E9563', 'Juan Manuel', 'Rosas', 'Robles', 'Inocuidad', 'disponible'),
(214, 'E9568', 'DULCE MARIA', 'MANZO', 'DOMINGUEZ', 'NOMINAS', 'asignado'),
(215, 'E14687', 'Alicia Marie', 'Jonh', 'm', 'Practicante', 'asignado'),
(216, 'E42187', 'Karla Cristina', 'Dueñas', 'Perez', 'Aux Nominista', 'asignado'),
(217, 'E42139', 'Anelsy', 'Rodriguez', 'Marin', 'Aux Nominista', 'asignado'),
(218, 'E14702', 'Georgina', 'Rangel', 'Gonzalez', 'Recepción', 'asignado'),
(219, 'E14704', 'Guadalupe Montserrat', 'Bautista', 'Torres', 'Aux inocuidad', 'activo'),
(220, 'E14705', 'Enrique Samuel', 'Barajas', 'Morales', 'Responsable Inouidad campo', 'activo'),
(221, 'E14697', 'Arlette Denisse', 'Gonzalez', 'Linares', 'Nominas', 'asignado'),
(222, 'E9572', 'Luis Eduardo', 'Hernandez', 'Vazquez', 'Devoluciones', 'asignado'),
(223, 'E9580', 'Julio Cesar', 'Cejudo', 'Hernandez', 'Produccion', 'asignado'),
(224, 'E9573', 'Mayra Susana', 'Ramirez', 'Lara', 'Contabilidad', 'asignado'),
(225, 'E9579', 'Fatima Ivanna', 'Velazquez', 'Perez', 'Aux Fiscal', 'asignado'),
(226, 'E9585', 'Jose Fernando', 'Pulido', 'Alvarez', 'Auxiliar de RRHH', 'asignado'),
(227, 'E0101', 'Miriam', 'Esqueda', 'Bejar', 'Jefa de calidad e Inocuidad', 'asignado'),
(228, 'E9591', 'Christian Amaury', 'Moreno', 'Estrada', 'Auxiliar cuentas por pagar', 'asignado'),
(229, 'E41815', 'Ana Zuceth', 'De Jesus', 'Blanco', 'Aux. Inocuidad', 'asignado'),
(230, 'E9590', 'Jos Armando', 'Ibarra', 'Gutierrez', 'Responsable de Reclutamiento', 'asignado');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `asignaciones`
--
ALTER TABLE `asignaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `equipo_id` (`equipo_id`);

--
-- Indices de la tabla `centrocoste`
--
ALTER TABLE `centrocoste`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `equipos`
--
ALTER TABLE `equipos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_equipos_status` (`status`);

--
-- Indices de la tabla `historial_equipo`
--
ALTER TABLE `historial_equipo`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `login`
--
ALTER TABLE `login`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_usuarios_estado` (`id`,`estado`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `asignaciones`
--
ALTER TABLE `asignaciones`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=218;

--
-- AUTO_INCREMENT de la tabla `centrocoste`
--
ALTER TABLE `centrocoste`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT de la tabla `equipos`
--
ALTER TABLE `equipos`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=202;

--
-- AUTO_INCREMENT de la tabla `historial_equipo`
--
ALTER TABLE `historial_equipo`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT de la tabla `login`
--
ALTER TABLE `login`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=231;

-- --------------------------------------------------------

--
-- Estructura para la vista `activos_fijos`
--
DROP TABLE IF EXISTS `activos_fijos`;

CREATE ALGORITHM=UNDEFINED DEFINER=`activos`@`%` SQL SECURITY DEFINER VIEW `activos_fijos`  AS SELECT `e`.`id` AS `id`, `e`.`equipo` AS `equipo`, `e`.`marca` AS `marca`, `e`.`modelo` AS `modelo`, `e`.`noEconomico` AS `no_economico`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`url_factura` AS `url_factura`, `e`.`foto` AS `foto`, `e`.`empresa_pertenece` AS `empresa_pertenece`, `e`.`centro_coste` AS `centro_coste`, `e`.`documento_baja` AS `documento_baja`, `e`.`status` AS `status`, date_format(`a`.`fecha_asignacion`,'%Y-%m-%d') AS `fecha_asignacion`, date_format(`a`.`fecha_devolucion`,'%Y-%m-%d') AS `fecha_devolucion`, `a`.`responsiva` AS `responsiva`, `a`.`ubicacion` AS `ubicacion`, `em`.`empleado_id` AS `empleado_id`, concat_ws(' ',`em`.`nombre`,`em`.`apellido_paterno`,`em`.`apellido_materno`) AS `nombre`, `em`.`departamento` AS `departamento`, `h`.`motivo` AS `motivo`, `em`.`id` AS `id_empleado`, date_format(`h`.`fechaRegistro`,'%Y-%m-%d') AS `fecha_registro` FROM (((`equipos` `e` left join `asignaciones` `a` on(`e`.`id` = `a`.`equipo_id` and `a`.`fecha_devolucion` is null)) left join `usuarios` `em` on(`a`.`usuario_id` = `em`.`id`)) left join `historial_equipo` `h` on(`h`.`id_equipo` = `e`.`id` and `h`.`id` = (select max(`h2`.`id`) from `historial_equipo` `h2` where `h2`.`id_equipo` = `e`.`id`))) ORDER BY `e`.`id` ASC ;

-- --------------------------------------------------------

--
-- Estructura para la vista `activos_fijos_2`
--
DROP TABLE IF EXISTS `activos_fijos_2`;

CREATE ALGORITHM=UNDEFINED DEFINER=`activos`@`%` SQL SECURITY DEFINER VIEW `activos_fijos_2`  AS SELECT `e`.`id` AS `id`, `e`.`equipo` AS `equipo`, `e`.`marca` AS `marca`, `e`.`modelo` AS `modelo`, `e`.`noEconomico` AS `no_economico`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`url_factura` AS `url_factura`, `e`.`foto` AS `foto`, `e`.`empresa_pertenece` AS `empresa_pertenece`, `e`.`centro_coste` AS `centro_coste`, `e`.`documento_baja` AS `documento_baja`, `e`.`status` AS `status`, date_format(`a`.`fecha_asignacion`,'%Y-%m-%d') AS `fecha_asignacion`, date_format(`a`.`fecha_devolucion`,'%Y-%m-%d') AS `fecha_devolucion`, `a`.`responsiva` AS `responsiva`, `a`.`ubicacion` AS `ubicacion`, `em`.`empleado_id` AS `empleado_id`, concat_ws(' ',`em`.`nombre`,`em`.`apellido_paterno`,`em`.`apellido_materno`) AS `nombre`, `em`.`departamento` AS `departamento`, `h`.`motivo` AS `motivo`, `em`.`id` AS `id_empleado`, date_format(`h`.`fechaRegistro`,'%Y-%m-%d') AS `fecha_registro` FROM (((`equipos` `e` left join `asignaciones` `a` on(`a`.`equipo_id` = `e`.`id` and `a`.`fecha_devolucion` is null)) left join `usuarios` `em` on(`a`.`usuario_id` = `em`.`id`)) left join (select `t1`.`id` AS `id`,`t1`.`id_equipo` AS `id_equipo`,`t1`.`estado` AS `estado`,`t1`.`fechaRegistro` AS `fechaRegistro`,`t1`.`motivo` AS `motivo` from (`historial_equipo` `t1` join (select `historial_equipo`.`id_equipo` AS `id_equipo`,max(`historial_equipo`.`id`) AS `max_id` from `historial_equipo` group by `historial_equipo`.`id_equipo`) `t2` on(`t1`.`id_equipo` = `t2`.`id_equipo` and `t1`.`id` = `t2`.`max_id`))) `h` on(`h`.`id_equipo` = `e`.`id`)) ORDER BY `e`.`id` ASC ;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `asignaciones`
--
ALTER TABLE `asignaciones`
  ADD CONSTRAINT `usuarios_index` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
