-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 02-03-2026 a las 08:29:07
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `mezclaslg`
--

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `activosbaja`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `activosbaja` (
`id` bigint(20)
,`no_economico` varchar(50)
,`equipo` text
,`marca` text
,`modelo` text
,`ns` text
,`tag` text
,`url_factura` text
,`foto` varchar(250)
,`empresa_pertenece` text
,`centro_coste` text
,`fecha_baja` varchar(10)
,`documento_baja` text
,`status` mediumtext
);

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
,`foto` varchar(250)
,`empresa_pertenece` text
,`centro_coste` text
,`documento_baja` text
,`status` text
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
-- Estructura Stand-in para la vista `aignacionesactivo`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `aignacionesactivo` (
`asignacion_id` bigint(20)
,`responsiva` text
,`ubicacion` text
,`ns` text
,`tag` text
,`modelo` text
,`marca` text
,`equipo` text
,`empleado_id` varchar(11)
,`nombre` text
,`apellido_paterno` text
,`apellido_materno` text
,`equipo_id` bigint(20)
,`usuario_id` bigint(20)
,`status` text
);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `aplicaciones`
--

CREATE TABLE `aplicaciones` (
  `id` int(11) NOT NULL,
  `id_tipo_aplicacion` int(11) NOT NULL,
  `aplicacion` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `aplicaciones`
--

INSERT INTO `aplicaciones` (`id`, `id_tipo_aplicacion`, `aplicacion`, `status`) VALUES
(1, 1, 'Araña Roja', 1),
(2, 1, 'Pulgon', 1),
(3, 1, 'Trips', 1),
(4, 1, 'Mosca Blanca', 1),
(5, 3, 'Mancha Angular', 1),
(6, 3, 'Antracnosis', 1),
(7, 3, 'Moho Gris (Botrytis cinerea)', 1),
(8, 2, 'Crecimiento', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `asignaciones`
--

CREATE TABLE `asignaciones` (
  `id` bigint(20) NOT NULL,
  `id_empleado` bigint(20) NOT NULL,
  `id_equipo` bigint(20) NOT NULL,
  `fecha_asignacion` timestamp NOT NULL DEFAULT current_timestamp(),
  `fecha_devolucion` timestamp NULL DEFAULT NULL,
  `ubicacion` text NOT NULL,
  `responsiva` text DEFAULT NULL,
  `estado` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `centrocoste`
--

CREATE TABLE `centrocoste` (
  `id` int(11) NOT NULL,
  `centroCoste` varchar(50) NOT NULL,
  `CustomCentrocoste` varchar(50) NOT NULL,
  `cc` varchar(20) NOT NULL,
  `empresa` varchar(50) NOT NULL,
  `rancho` varchar(20) NOT NULL,
  `cultivo` varchar(20) NOT NULL,
  `variedad` varchar(100) NOT NULL,
  `porcentajes` varchar(50) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `centrocoste`
--

INSERT INTO `centrocoste` (`id`, `centroCoste`, `CustomCentrocoste`, `cc`, `empresa`, `rancho`, `cultivo`, `variedad`, `porcentajes`, `status`) VALUES
(4, 'MFIMAM Ario/Maíz', 'Moras Finas (Ario Maíz)', 'MFIMAM', 'Moras Finas', 'Potrero', 'Maiz', 'Antilope,Pioner,NSC', '100,0,0', 1),
(6, 'BCEMLL La Loma/Zarzamora', 'Bayas del Centro( La Loma)', 'BCEMLL', 'Bayas del Centro', 'La Loma', 'Zarzamora', 'Paulinas MC,BT304 MC,Lauritas MC,Rebecas MC,Elviras MC,Normitas MC,NSC', '30,20,15,20,5,10,0', 1),
(8, 'BCEMZ Zapote/Zarzamora', 'Bayas del Centro( Zapote )', 'BCEMZ', 'Bayas del Centro', 'Zapote', 'Zarzamora', 'Elviras MC,Rebecas MC,Paulinas MC,Rebecas NP,NSC', '45,15,25,15,0', 1),
(10, 'MFIMSG Santiaguillo/Frambuesa', 'Moras Finas (Santiaguillo)', 'MFIMSG ', 'Moras Finas', 'Romero', 'Frambueza', 'Mya MC,Marilym MC,NSC', '70,30,0', 1),
(11, 'BIOJATA Atemajac/Arandano', 'Bioagricultura (Atemajac Arandano)', 'BIOJATA', 'Bioagricultura', 'Atemajac', 'Arandano', 'Arana MC,Corrina MC,Dupree MC,Rosita MC,NSC\n', '89,8,0,3,0', 1),
(14, 'MFIMAS Ario/Fresa', 'Moras Finas (Ario Fresa)', 'MFIMAS', 'Moras Finas', 'Potrero', 'Fresa', 'Minerva NP,Veronica NP,Marisabel NP,JC033,JC032,NSC', '52,26,13,5,4,0', 1),
(17, 'MFIMAF Ario/Frambuesa', 'Moras Finas (Ario Frambuesa)', 'MFIMAAF', 'Moras Finas', 'Potrero', 'Frambueza', 'Mya MC 3,Marilyn MC,Mya MC,Marilyn NP,Mya NP,NSC', '30,30,20,10,10,0', 1),
(18, 'BIOJATF Atemajac/Fresa', 'Bioagricultura (Atemajac Fresa)', 'BIOJATF', 'Bioagricultura', 'Atemajac', 'Fresa', 'Minerva NP,Dayana NP,NSC', '65,35,0', 1),
(19, 'MFIMPI Paraíso/Zarzamora', 'Moras Finas (Paraiso)', 'MFIMPI ', 'Moras Finas', 'Romero', 'Zarzamora', 'Lauritas MC,Rebecas MC,Elviras MC,Normitas MC,Paulinas MC,NSC', '21,9,20,25,25,0', 1),
(20, 'MFIMJ Jimenez/Fresa', 'Moras Finas(Jimenez Fresa)', 'MFIMJ', 'Moras Finas', 'Romero', 'Fresa', 'Veronica NP,NSC', '100,0', 1),
(24, 'MFIMMPS Rincón/Frambuesa', 'Moras Finas(Rincon Frambuesa)', 'MFIMMPS', 'Moras Finas', 'Romero', 'Frambueza\n', 'Marilyn NP,Mya NP,NSC', '75,25,0', 1),
(27, 'BCEMOD Ojo de Agua/Arandano', 'Bayas del Centro (Ojo de Agua Arandano)', 'BCEMOD', 'Bayas del Centro', 'Ojo de Agua', 'Arandano', 'Aranas,Kirras,Dupree,Corrina,NSC', '50,10,15,25,0', 1),
(29, 'MFIMCA Casas de Altos/Zarzamora', 'Moras Finas(Casas de Altos)', 'MFIMCA', 'Moras Finas', 'Casas de Altos', 'Zarzamora', 'Rebecas MC,NSC', '100,0', 1),
(30, 'MFIMGZ Guzman/Frambuesa', 'Moras Finas (Guzman)', 'MFIMGZ ', 'Moras Finas', 'Romero', 'Frambueza', 'Mya MC,NSC', '100,0', 1),
(32, 'BCEODA Ojo de Agua/Zarzamora', 'Bayas del Centro(Ojo de Agua Zarzamora)', 'BCEODA', 'Bayas del Centro', 'Ojo de Agua', 'Zarzamora', 'Lauritas MC,Rebecas MC,Rebecas NP,Elviras MC,Normitas MC,NSC', '50,10,15,10,15,0', 1),
(34, 'MFIMCV Chivas/Fresa', 'Moras Finas (Chivas Fresa)', 'MFIMCV', 'Moras Finas', 'Romero', 'Fresa', 'Minerva NP,Veronica NP,NSC', '75,25,0', 1),
(35, 'MFIMPRN Presa/Frambuesa', 'Moras Finas(Presa Frambuesa)', 'MFIMPRN', 'Moras Finas', 'Romero', 'Frambueza', 'Marilyn NP,Mya NP,NSC', '45,55,0', 1),
(36, 'BIOJOHA  Ahualulco/Zarzamora', 'Bioagricultura (Ahualulco Zarzamora)', 'BIOJOHA ', 'Bioagricultura', 'Ahualulco', 'Zarzamora', 'Lauritas MC,Paulinas MC,Rebecas MC,NSC', '30,30,40,0', 1),
(37, 'EPAJSF Seccion 7 Fresas/fresa', 'Lugar Agricola (Seccion 7)', 'EPAJSF', 'Lugar Agricola', 'Seccion 7 Fresas', 'Fresa', 'Minerva MC,Minerva NP,Dayana NP,NSC', '55,15,30,0', 1),
(38, 'BIOJVIATM - Vivienda Atemajac', 'Bioagricultura(Vivienda Atemajac)', 'BIOJVIATM', 'Bioagricultura', 'Atemajac', 'Arandano', 'General', '100', 1),
(39, 'MFIMSM Santiagillo/Maíz', 'Moras Finas (Santiaguillo Maiz)', 'MFIMSM ', 'Moras Finas', 'Santiaguillo', 'Maiz', 'Antilope,NSC', '100,0', 1),
(40, 'MFIMRM Rincon/Maíz', 'Moras Finas(Rincon Maiz)', 'MFIMRM', 'Moras Finas', 'Rincon', 'Maiz', 'Maiz,NSC', '100,0', 1),
(41, 'MFIMPM Paraiso/Maíz', 'Moras Finas(Paraiso Maiz)', 'MFIMPM', 'Moras Finas', 'Paraiso', 'Maiz', 'Maiz,NSC', '100,0', 1),
(42, 'MFIMGMI Guzman/Maíz', 'Moras Finas (Guzman Maíz)', 'MFIMGMI ', 'Moras Finas', 'Guzman', 'Maiz', 'Antilope,NSC', '100,0', 1),
(43, 'MFIMCM Chivas/Maíz', 'Moras Finas (Chivas Maíz)', 'MFIMCM', 'Moras Finas', 'Chivas', 'Maiz', 'Maiz,NSC', '100,0', 1),
(44, 'MFIMJM Jimenez/Maíz', 'Moras Finas (Jimenez Maiz)', 'MFIMJM', 'Moras Finas', 'Jimenez', 'Maiz', 'Antilope,NSC', '100,0', 1),
(46, 'MFIMPRN Rincon/Frambuesa', 'Moras Finas (Rincon)', 'MFIMPRN', 'Moras Finas', 'Rincon', 'Frambueza', 'Mya MC,NSC', '100,0', 1),
(47, 'MFIMPROLG PRORRATEO GRUPO LG FRUTAS ', 'Moras Finas (PRORRATEO GRUPO LG FRUTAS )', 'MFIMPROLG', 'Moras Finas', 'General', 'General', 'General', '', 1),
(48, 'MFIMPRTO PRORRATEO', 'Moras Finas (PRORRATEO)', 'MFIMPRTO', 'Moras Finas', 'General', 'General', 'General', '', 1),
(49, 'MFIMOA  Administracion', 'Moras Finas (Administracion)', 'MFIMOA', 'Moras Finas', 'General', 'General', 'General', '', 1),
(50, 'MFIMOAOP PURIFICADORA Y COMBUSTIBLES', 'Moras Finas (PURIFICADORA Y COMBUSTIBLES)', 'MFIMOAOP', 'Moras Finas', 'General', 'General', 'General', '', 1),
(51, 'MFIMOACZ Zarzamora', 'Moras Finas (Zarzamora)', 'MFIMOACZ', 'Moras Finas', 'General', 'General', '', '', 1),
(52, 'MFIMOACF FRAMBUESA', 'Moras Finas (Frambuesa)', 'MFIMOACF', 'Moras Finas', 'General', 'General', 'General', '', 1),
(53, 'BCEMOZ Ojo de Agua/Zarzamora', 'Bayas del Centro(Ojo de Agua)', 'BCEMOZ', 'Bayas del Centro', 'Ojo de Agua', 'Zarzamora', 'Lauritas MC,Rebecas MC,Elviras MC,Normitas MC,NSC', '50,10,15,10,0', 1),
(54, 'BCEMOAOPC PURIFICADORA Y COMBUSTIBLES', 'Bayas del Centro (PURIFICADORA Y COMBUSTIBLES)', 'BCEMOAOPC', 'Bayas del Centro', 'General', 'General', 'General', '', 1),
(55, 'BCEMOACZO Zarzamora', 'Bayas del Centro (Zarzamora)', 'BCEMOACZO', 'Bayas del Centro', 'General', 'General', 'General', '', 1),
(56, 'BCEMOA  ADMINISTRACION ', 'Bayas del Centro (ADMINISTRACION )', 'BCEMOA', 'Bayas del Centro', 'General', 'General', 'General', '', 1),
(57, 'BCEMPROL  PRORRATEO GRUPO LG FRUTAS ', 'Bayas del Centro(PRORRATEO GRUPO LG FRUTAS )', 'BCEMPROL', 'Bayas del Centro', 'General', 'General', 'General', '', 1),
(58, 'BIOJAH Ahualulco', 'Bioagricultura (AHUALULCO)', 'BIOJAH', 'Bioagricultura', 'General', 'General', 'General', '', 1),
(59, 'BIOJOAPC  PURIFICADORA Y COMBISTIBLES', 'Bioagricultura (PURIFICADORA Y COMBISTIBLES)', 'BIOJOAPC', 'Bioagricultura', 'General', 'General', 'General', '', 1),
(60, 'BIOJOAAD  ADMINISTRACION ', 'Bioagricultura (ADMINISTRACION )', 'BIOJOAAD', 'Bioagricultura', 'General', 'General', 'General', '', 1),
(61, 'BIOJPROLG  PRORRATEO GRUPO LG FRUTAS ', 'Bioagricultura  (PRORRATEO GRUPO LG FRUTAS )', 'BIOJPROLG', 'Bioagricultura', 'General', 'General', 'General', '', 1),
(62, 'BIOJPROA   PRORRATEO ATEMAJAC ', 'Bioagricultura (PRORRATEO ATEMAJAC )', 'BIOJPROA', 'Bioagricultura', 'General', 'General', 'General', '', 1),
(63, 'LGFMBCE  BAYAS DEL CENTRO', 'LG FRUTAS (BAYAS DEL CENTRO)', 'LGFMBCE ', 'Lg Frutas', 'General', 'General', 'General', '', 1),
(65, 'MFIMPL Pelillos/Fresa', 'Moras Finas (Pelillos)', 'MFIMPL', 'Moras Finas', 'Pelillos', 'Fresa', 'Minerva,Itzel,Veronica,Yuritzi,Marisabel,NSC', '50,10,15,10,0,0', 0),
(66, 'MFIMSJ San Juan', 'Moras Finas (San Juan)', 'MFIMSJ', 'Moras Finas', 'San Juan', 'Productivo', 'General', '', 0),
(67, 'MFIMPS Presa', 'Moras Finas (Presa)', 'MFIMPS', 'Moras Finas', 'Presa', 'General', 'General', '', 0),
(68, 'MFIMPZ	Pelillos Maiz', 'Moras Finas (Pelillos Maiz)', 'MFIMPZ	', 'Moras Finas', 'Pelillos', 'Maiz', 'Maiz,NSC', '100,0', 0),
(69, 'MFIMBCE Movimientos', 'Moras Finas (Movimientos)', 'MFIMBCE', 'Moras Finas', 'General', 'General', 'General', '', 0),
(70, 'BIOJEPA General', 'Bayas del Centro (BIOJEPA)', 'BIOJEPA', 'Bioagricultura', 'General', 'General', 'General', '', 0),
(71, 'MFIMPRM Presa Maiz', 'Moras Finas (Presa Maiz)', 'MFIMPRM', 'Moras Finas', 'Presa', 'Maiz', 'Maiz,NSC', '0,0', 0),
(72, 'BIOJOA Oficina Michoacan', 'Bioagricultura (Oficina Michoacan)', 'BIOJOA', 'Bioagricultura', 'General', 'General', '', '', 0),
(73, 'BIOJATMV Atemajac Vacio', 'Bioagricultura (Atemajac Vacio)', 'BIOJATMV', 'Bioagricultura', 'Atemajac', 'General', 'General\r\n', '', 1),
(74, 'BCEMMFI Prestamos', 'Bayas del Centro (Prestamos)', 'BCEMMFI', 'Bayas del Centro', 'General', 'General', 'General', '', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `departamentos`
--

CREATE TABLE `departamentos` (
  `id` int(11) NOT NULL,
  `departamento` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `departamentos`
--

INSERT INTO `departamentos` (`id`, `departamento`, `status`) VALUES
(1, 'Prenomina', 1),
(2, 'Nomina Administrativa', 1),
(3, 'IMSS', 1),
(4, 'Timbrado', 1),
(5, 'Banca Movil', 1),
(6, 'Recursos Humanos', 1),
(7, 'Nominas', 1),
(8, 'Cuentas Por Pagar', 1),
(9, 'Cuentas Por Cobrar', 1),
(10, 'Juridico', 1),
(11, 'Fiscal', 1),
(12, 'Tesoreria', 1),
(13, 'Activos Fijos', 1),
(14, 'Gerencia', 1),
(15, 'Produccion', 1),
(16, 'Sistemas', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empleados`
--

CREATE TABLE `empleados` (
  `id` bigint(20) NOT NULL,
  `empleado_id` varchar(11) NOT NULL,
  `nombre` text NOT NULL,
  `apellido_paterno` text NOT NULL,
  `apellido_materno` text NOT NULL,
  `departamento` text NOT NULL,
  `puesto` varchar(100) NOT NULL,
  `estado` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `empleados`
--

INSERT INTO `empleados` (`id`, `empleado_id`, `nombre`, `apellido_paterno`, `apellido_materno`, `departamento`, `puesto`, `estado`) VALUES
(3, 'E9208', 'Yessica Elena', 'Ayala', 'Pedroza', 'Cuentas por pagar', 'Cuentas por pagar', 'asignado'),
(4, 'E9010', 'Marisela', 'Andrade', 'Fernandez', 'Finanzas', 'Gte. admon y finanzas', 'asignado'),
(5, 'E9066', 'Carmen Dolores', 'Cervantes', 'Cazarez', 'Contabilidad', 'Jefe de Contabilidad', 'asignado'),
(6, 'E9421', 'Laura Gisela', 'Molina', 'Gallardo', 'Cuentas por pagar', 'Auxiliar cuentas por pagar', 'disponible'),
(7, 'E9157', 'Jesus Eric', 'Lopez', 'Chavez', 'Fiscal', 'Encargado contador Fiscal', 'asignado'),
(8, 'E9289', 'Judith', 'Cano', 'Gomez', 'Contabilidad', 'Encargado contador Finanzas', 'asignado'),
(9, 'E9487', 'Luis ngel', 'Ortega', 'Aviña', 'Fiscal', 'Responsable fiscal', 'asignado'),
(10, 'E9138', 'Maria Soledad', 'Villanueva', 'Sanchez', 'Contabilidad', 'Responsable contador finanzas', 'asignado'),
(11, 'E9222', 'Isabel Guadalupe', 'Zamora', 'Ramirez', 'Finanzas', 'Encargada de costos y presupuestos', 'asignado'),
(79, 'E9008', 'Maria de Lourdes', 'Sandoval', 'Martinez', 'Cuentas por pagar', 'Jefa de cuentas por pagar', 'asignado'),
(80, 'E9151', 'Pablo', 'Cruz', 'Sepulveda', 'Compras', 'auxiliar de compras', 'asignado'),
(81, 'E9022', 'Maria Ines', 'Reyes', 'Manzo', 'Compras', 'Encargada de compras operativas', 'asignado'),
(82, 'E9007', 'Gabriela', 'Alvarez', 'Briseño', 'Finanzas', 'Encargada de asignación de pagos', 'asignado'),
(83, 'E9178', 'Karla Lizet', 'Pulido', 'Sanchez', 'Juridico', 'Auxiliar Juridico', 'disponible'),
(84, 'E9415', 'Angelica Maria', 'Gonzalez', 'Ruiz', 'Fiscal', 'Auxiliar Fiscal', 'asignado'),
(85, 'E9034', 'Salvador', 'Cuevas', 'Ruiz', 'Juridico', 'Jefe de Jurídico', 'asignado'),
(86, 'E9001', 'Mariela Margarita', 'Verduzco', 'Garcia', 'Administracion', 'Subdireccion administrativa', 'asignado'),
(87, 'E0002', 'Luis', 'Garcia', 'Arroyo', 'Gerencia', 'Dirección general', 'asignado'),
(88, 'E9023', 'Mayra Elizabeth', 'Sepulveda', 'Vargas', 'Administracion', 'Asistente administrativa', 'asignado'),
(89, 'E9225', 'Janett', 'Medina', 'Mendez', 'Gerencia', 'Gerente general', 'asignado'),
(90, 'E9251', 'Monica Paulina', 'Rodriguez', 'Onofre', 'Cuentas por pagar', 'Auxiliar cuentas por pagar', 'asignado'),
(91, 'E9028', 'Marisela', 'Agredano', 'Rocha', 'Devoluciones', 'Auxiliar de devoluciones y compensaciones', 'asignado'),
(92, 'E9314', 'Lydia', 'LLamas', 'Peña', 'Cuentas por pagar', 'Auxiliar cuentas por pagar', 'asignado'),
(93, 'E9313', 'Ana Lilia', 'Cortez', 'Aldaz', 'Cuentas por pagar', 'Auxiliar cuentas por pagar', 'asignado'),
(94, 'E9310', 'Emmanuel', 'Villanueva', 'Ochoa', 'Contabilidad', 'Auxiliar contable', 'activo'),
(95, 'E9491', 'Jorge Alejandro', 'Barrera', 'Mendez', 'Devoluciones', 'Responsable de devoluciones y compensaciones', 'activo'),
(96, 'E9425', 'Alejandra', 'Damian', 'Avalos', 'Contabilidad', 'Auxiliar contable', 'asignado'),
(97, 'E9419', 'Rosa Maria', 'Mota', 'Nolasco', 'Cuentas por cobrar', 'Auxiliar cuentas por cobrar', 'asignado'),
(98, 'E9413', 'Rafael', 'Ventura', 'Herrera', 'Cuentas por pagar', 'Auxiliar cuentas por pagar', 'asignado'),
(99, 'E9312', 'Cindy Adriana', 'Palomera', 'Ramirez', 'Compras', 'Encargada de compras administrativas', 'asignado'),
(100, 'E9442', 'Guillermina', 'Oseguera', 'Meza', 'Compras', 'auxiliar de compras', 'asignado'),
(101, 'E9323', 'Alexandra', 'Montañez', 'Zamora', 'Devoluciones', 'Auxiliar de devoluciones y compensaciones', 'activo'),
(102, 'E9454', 'Katia Paulina', 'Leon', 'Garcia', 'Activos Fijos', 'Encargada de Activos fijos', 'disponible'),
(103, 'E9462', 'Analia', 'Mendez', 'Casillas', 'Cuentas por pagar', 'Auxiliar cuentas por pagar', 'asignado'),
(104, 'E9463', 'Marco Uriel', 'Magaña', 'Valencia', 'Cuentas por cobrar', 'Responsable cuentas por cobrar', 'disponible'),
(105, 'E9295', 'Carlos Alberto', 'Infante', 'Santos', 'Compras', 'Responsable de partes relacionadas', 'asignado'),
(106, 'E9496', 'Luis Alberto', 'Fernandez', 'Cortez', 'Juridico', 'Auxiliar Juridico', 'asignado'),
(107, 'E9417', 'Erika josheline', 'Arevalos', 'Valdes', 'Compras', 'auxiliar de compras', 'asignado'),
(108, 'E9475', 'Jose Alejandro', 'Figueroa', 'Alcantar', 'Fiscal', 'Auxiliar Fiscal', 'asignado'),
(109, 'E9501', 'Jesus Fernando', 'Gaona', 'Orozco', 'Fiscal', 'Auxiliar Fiscal', 'asignado'),
(110, 'E9550', 'Paulina Edith', 'Bravo', 'Contreras', 'Devoluciones', 'Auxiliar de devoluciones y compensaciones', 'asignado'),
(111, 'E9254', 'Laura Elena', 'Zarco', 'Servin', 'Nominas', 'Encargada de nomina Michoacan', 'asignado'),
(112, 'E9476', 'Cesar Alejandro', 'Morales', 'Calderon', 'Nominas', 'Nominista', 'disponible'),
(113, 'E9550', 'Paulina', 'Zavala', 'Callado', 'Nominas', 'Nominista', 'disponible'),
(114, 'E9410', 'Ana Isabel', 'Gonzalez', 'Vega', 'Nominas Administrativa', 'Auxiliar de nomina administrativa', 'asignado'),
(115, 'E9352', 'Esperanza', 'Asencio', 'Munguia', 'Nominas', 'Nominista', 'asignado'),
(116, 'E9013', 'Veronica', 'Lara', 'Garcia', 'Nominas', 'Encargada de nomina fiscal', 'asignado'),
(117, 'E9285', 'Jose Manuel', 'Olvera', 'Guerra', 'Produccion', 'Auditor', 'asignado'),
(118, 'E9009', 'Alfredo', 'Avila', 'Laderos', 'Administracion', 'Director comercial', 'asignado'),
(119, 'E9490', 'Jonathan Uriel', 'Verduzco', 'Juarez', 'Recursos Humanos', 'Encargado de Reclutamiento', 'asignado'),
(120, 'E9003', 'Estrella', 'Yerena', 'Torres', 'Nominas', 'Jefa de nominas', 'asignado'),
(121, 'E9044', 'Cintya Lorena', 'Aguiñoga', 'Bravo', 'Nominas', 'Nominista', 'asignado'),
(122, 'E9436', 'Miguel Adrian', 'Moctezuma', 'Rodriguez', 'Timbrado', 'Nominista de timbrado', 'asignado'),
(123, 'E9021', 'Alondra Guadalupe', 'Escamilla', 'Gomez', 'Nominas', 'Nominista', 'asignado'),
(124, 'E9441', 'Arnulfo', 'Hernandez', 'Maldonado', 'Recursos Humanos', 'Encargado de Transportes', 'asignado'),
(125, 'E9411', 'Dulce Maria', 'Perez', 'Villalobos', 'Timbrado', 'Nominista de timbrado', 'asignado'),
(126, 'E9242', 'Yerania', 'Mejia', 'Lupian', 'Timbrado', 'Nominista de timbrado', 'disponible'),
(127, 'E9243', 'Elizabeth', 'Cortes', 'Estrada', 'Timbrado', 'Nominista de timbrado', 'asignado'),
(128, 'E9451', 'Hiroshima', 'Viveros', 'Mederos', 'Timbrado', 'Nominista de timbrado', 'asignado'),
(129, 'E9437', 'Itzel', 'Chavez', 'Juarez', 'Nominas', 'Nominista', 'asignado'),
(130, 'E9258', 'Maria del Carmen', 'Valdez', 'Magaña', 'Timbrado', 'Nominista de timbrado', 'asignado'),
(131, 'E9308', 'Melissa', 'Diaz', 'Gonzalez', 'Sistemas', 'Auxiliar de sistemas', 'asignado'),
(132, 'E9276', 'Paola Ivonne', 'Ponce', 'Guillen', 'Nominas', 'Nominista', 'asignado'),
(133, 'E9241', 'Sergio Antonio', 'Leon', 'Herrera', 'Nominas', 'Nominista', 'asignado'),
(134, 'E9303', 'Maricarmen', 'Hernandez', 'Espinoza', 'Banca Movil', 'Auxiliar de banca', 'asignado'),
(135, 'E9302', 'Raquel Olga', 'Fajardo', 'Alarcon', 'Timbrado', 'Nominista de timbrado', 'disponible'),
(136, 'E9316', 'Sandra Lucia', 'Vazquez', 'Linares', 'Nominas', 'Nominista', 'asignado'),
(137, 'E9060', 'Jesus', 'Ramirez', 'Garibay', 'Sistemas', 'Jefe TI', 'asignado'),
(138, 'E9292', 'Oscar Alberto', 'Sanchez', 'Garcia', 'Nominas Administrativa', 'Encargado nomina administrativa', 'disponible'),
(139, 'E9414', 'Eduardo Daniel', 'Zaragoza', 'Hermandez', 'Sistemas', 'Encargado de desarrollo', 'asignado'),
(140, 'E9456', 'Maria Fernanda', 'Ramirez', 'zavala', 'Timbrado', 'Nominista de timbrado', 'asignado'),
(141, 'E9159', 'Jesus', 'Cuadra', 'Reyes', 'Sistemas', 'Encargado soporte tecnico', 'asignado'),
(142, 'E9444', 'Sandy Maribel', 'Romero', 'Victoria', 'Recursos Humanos', 'Jefa de RRHH', 'asignado'),
(143, 'E9257', 'Maria Asuncion', 'Martinez', 'Galvan', 'Timbrado', 'Encargada de imss y timbrado', 'asignado'),
(144, 'E9488', 'Claudia Alejandra', 'Soto', 'Ramirez', 'Gerencia', 'Gerente RRHH', 'asignado'),
(145, 'E9294', 'Jorge Luis', 'Diaz', 'Gonzalez', 'Nominas', 'Auxiliar nominas Checador', 'asignado'),
(146, 'E9132', 'Gustavo Alfonso', 'Ramos', 'Medina', 'Produccion', 'Auxiliar administrativo de almacén', 'disponible'),
(147, 'E9017', 'Maria Socorro', 'Romero', 'Martinez', 'Produccion', 'Auxiliar administrativo de almacén', 'asignado'),
(148, 'E9006', 'Octavio', 'Garcia', 'Farias', 'Produccion', 'Jefe de costos y almacenes', 'asignado'),
(149, 'E9306', 'Alondra Yanet', 'Valencia', 'Gomez', 'Produccion', 'Auxiliar administrativo de campo', 'disponible'),
(150, 'E9478', 'Monica Teresita', 'Romero', 'Lopez', 'Inocuidad', 'Gerente de inocuidad', 'disponible'),
(151, 'E9261', 'Yaneth Cristina', 'Ruiz', 'Coronado', 'Inocuidad', 'Auxiliar administrativo de inocuidad', 'asignado'),
(152, 'E9301', 'Ernesto', 'Catro', 'Garcia', 'Inocuidad', 'Auxiliar administrativo de inocuidad', 'disponible'),
(153, 'E9304', 'Sergio Humberto', 'Castellanos', 'Castellanos', 'Produccion', 'Gerente de Maquinaria y transporte', 'asignado'),
(154, 'E9134', 'Miguel Eduardo', 'Alfaro', 'Garcia', 'Produccion', 'Auxiliar administrativo', 'asignado'),
(155, 'E9262', 'Estefani', 'Cuevas', 'Reyes', 'Inocuidad', 'Auxiliar administrativo de inocuidad', 'asignado'),
(156, 'E9042', 'German', 'Ubaldo', 'Cruz', 'Produccion', 'Encargado de Purificadora y combustibles', 'asignado'),
(157, 'E9133', 'Martin Alejandro', 'Esparza', 'Tellez', 'Activos Fijos', 'Responsable de activos fijos', 'asignado'),
(158, 'E9459', 'Miguel', 'Bravo', 'Villafuerte', 'Recursos Humanos', 'Responsable de seguridad laboral', 'asignado'),
(159, 'E9215', 'Luis Jaime', 'Salas', 'Hurtado', 'Produccion', 'Encargado de Almacenes', 'activo'),
(160, 'E9070', 'Jonathan Ivan', 'Ruiz', 'Garcia', 'Nominas', 'Auxiliar de nomina checador', 'asignado'),
(161, 'E9483', 'Jazmin', 'Garibay', 'Rodriguez', 'Recursos Humanos', 'Auxiliar de RRHH', 'asignado'),
(162, 'E9495', 'Cecilia', 'Rodriguez', 'Trinidad', 'Produccion', 'Auxiliar administrativo de produccion', 'asignado'),
(163, 'E9016', 'Edgar Arturo', 'Saavedra', 'Hernandez', 'Produccion', 'Jefe de Mantenimiento', 'asignado'),
(164, 'E9214', 'Michel Alejandro', 'Gonzalez', 'Ortiz', 'Nominas', 'Auxiliar nominas Checador', 'asignado'),
(165, 'E9104', 'Miguel Angel', 'Ramirez', 'Torres', 'Produccion', 'Encargado de cedis', 'asignado'),
(166, 'E9120', 'Elva Abigail', 'Ortiz', 'Barba', 'Gerencia', 'Gerente de producción general', 'asignado'),
(167, 'E9428', 'Alma Lilia', 'Mateo', 'Mejia', 'Nominas', 'Auxiliar nominas Checador', 'asignado'),
(168, 'E9553', 'Alejandra', 'Zavala', 'Muños', 'Nominas', 'Auxiliar nominas Checador', 'disponible'),
(169, 'E9155', 'Israel', 'Cornejo', 'Madrigal', 'Nominas', 'Auxiliar nominas Checador', 'disponible'),
(170, 'E9412', 'Luis Fernando', 'Pacheco', 'Hernadez', 'Nominas', 'Auxiliar nominas Checador', 'disponible'),
(171, 'E9498', 'Estephany', 'Fuentes', 'Hilario', 'Recursos Humanos', 'Auxiliar de RRHH', 'asignado'),
(172, 'E9520', 'Sagrario', 'Flores', 'Garduño', 'Produccion', 'Responsable de cedis ahualulco', 'asignado'),
(173, 'E9461', 'Ricardo Jesus', 'Bañuelos', 'Jiménez', 'Recursos Humanos', 'Responsable de RRHH ahualulco', 'asignado'),
(174, 'E9529', 'Maria Patricia', 'Bañuelos', 'Gonzalez', 'Nominas', 'Nominita Ahualulco', 'asignado'),
(175, 'E9555', 'Sarai', 'Espiritu', 'Hernandez', 'Recursos Humanos', 'Auxiliar seguridad laboral y Salud', 'disponible'),
(176, 'E9466', 'Maria Rita', 'Solorzano', 'Garcia', 'Inocuidad', 'Supervisor Inocuidad', 'asignado'),
(177, 'E9503', 'Abraham', 'Garcia', 'Corona', 'Produccion', 'Director de operaciones', 'asignado'),
(178, 'E50002', 'Miriam', 'Cruz', 'Marcial', 'Nominas', 'Nominista', 'asignado'),
(179, 'E50275', 'Ana Gisela', 'Garcia', 'Bravo', 'Nominas', 'Nominista', 'asignado'),
(180, 'E9137', 'Luis andres', 'Lopez', 'Contreras', 'Nominas', 'Encargado de nomina jalisco', 'asignado'),
(181, 'E40781', 'Antonia Anai', 'Mares', 'Ramirez', 'Nominas', 'Auxiliar nominas', 'asignado'),
(182, 'E31849', 'Dayana', 'Vargas', 'Geronimo', 'Produccion', 'Auxiliar almacen', 'asignado'),
(183, 'E36544', 'Ana Cristina', 'Guzman', 'Montejo', 'Nominas', 'Auxiliar nominas', 'asignado'),
(184, 'E40679', 'Ivon', 'Lopez', 'Rivas', 'Nominas', 'Auxiliar nominas', 'asignado'),
(185, 'E39603', 'Lucero', 'Hernandez', 'Bañuelos', 'Nominas', 'Auxiliar nominas', 'asignado'),
(187, 'E9413', 'Rafel', 'Ventura', 'Herrera', 'Compras', 'Responsable de costos', 'asignado'),
(189, 'E14663', 'Aurora Guadalupe', 'Hernandez', 'Gonzalez', 'Nominas', 'Nominas', 'asignado'),
(190, 'E9439', 'Jose Luis', 'Anaya', 'Mariscal', 'Produccion', 'Gerente de produccion frambuesa', 'asignado'),
(192, 'E9130', 'Miguel Angel', 'Mora', 'Villa', 'Produccion', 'Gerente de produccion', 'asignado'),
(193, 'E9300', 'Martin', 'Barbosa', 'Berrospe', 'Inocuidad', 'Aux. Administrativo inocuidad', 'asignado'),
(194, 'E9557', 'Jorge Eduardo', 'Ramirez', 'Leon', 'Recursos Humanos', 'Checador', 'asignado'),
(195, 'E9261', 'Yaneth Cristina', 'Ruiz', 'Coronado', 'Inocuidad', 'Auxiliar administrativo de inocuidad', 'disponible'),
(196, 'E9556', 'America', 'Gutierrez', 'Montero', 'Produccion', 'Auxiliar administrativo de almacén', 'asignado'),
(197, 'E41070', 'LIZBETH MARIEL', 'PEREZ', 'OCHOA', 'Nominas', 'Auxiliar nominas', 'asignado'),
(198, 'E38220', 'ELSA PAOLA', 'RUIZ', 'ALVAREZ', 'Inocuidad', 'Supervisor Inocuidad', 'asignado'),
(199, 'E9352', 'Guadalupe Esperanza', 'Gil', 'Tinoco', 'Inocuidad', 'Auxiliar administrativo de inocuidad', 'asignado'),
(200, 'E9495', 'CECILIA', 'RODRIGUEZ', 'TRINIDAD', 'Produccion', 'Auxiliar administrativo de produccion', 'disponible'),
(201, 'E9238', 'ANDREA ESTEPHANIA', 'OJEDA', 'RAZO', 'Recursos Humanos', 'Checador', 'disponible'),
(202, 'E9440', 'KAREN ALEJANDRA', 'GONZALEZ', 'RODRIGUEZ', 'Produccion', 'Monitoreo de plagas', 'asignado'),
(203, 'E9474', 'SALVADOR MANUEL', 'AVIÑA', 'ALVARADO', 'Recursos Humanos', 'Checador', 'asignado'),
(204, 'E9569', 'Jessyca Yaneth', 'Mora', 'Zaragoza', 'Recursos Humanos', 'Checador', 'disponible'),
(205, 'E9456', 'Jose Luis', 'Rodriguez', 'Torres', 'Recursos Humanos', 'Checador', 'asignado'),
(206, 'E9542', 'RAYMUNDO', 'PASCUAL', 'SOLANO', 'Recursos Humanos', 'Encargado RRHH Jalisco', 'asignado'),
(207, 'E9438', 'ANA ROSA', 'GUTIERREZ', 'BLANCO', 'Produccion', 'Responsable cedis Atemajac', 'asignado'),
(208, 'E40312', 'PABLO', 'GUADALUPE', 'RODRIGUEZ', 'Produccion', 'AUX. PARQUE VEHICULAR', 'asignado'),
(209, 'E38967', 'Nancy Esmeralda', 'Ramirez', 'Lopez', 'Produccion', 'Aux.produccion campo', 'asignado'),
(210, 'E21404', 'VANESSA JAZMIN', 'MARES', 'BAUTISTA', 'Recursos Humanos', 'AUX RRHH', 'asignado'),
(211, 'E09254', 'Daniel Geovanny', 'Tolentino', 'Romero', 'Recursos Humanos', 'Checador', 'asignado'),
(212, 'E95561', 'Ernesto', 'Gutierrez', 'Navarro', 'Nominas', 'Auxiliar nominas Checador', 'asignado'),
(213, 'E9563', 'Juan Manuel', 'Rosas', 'Robles', 'Inocuidad', 'Inocuidad', 'disponible'),
(214, 'E9568', 'DULCE MARIA', 'MANZO', 'DOMINGUEZ', 'Nominas', 'NOMINAS', 'asignado'),
(215, 'E14687', 'Alicia Marie', 'Jonh', 'm', 'Practicante', 'Practicante', 'asignado'),
(216, 'E42187', 'Karla Cristina', 'Dueñas', 'Perez', 'Nominas', 'Aux Nominista', 'asignado'),
(217, 'E42139', 'Anelsy', 'Rodriguez', 'Marin', 'Nominas', 'Aux Nominista', 'asignado'),
(218, 'E14702', 'Georgina', 'Rangel', 'Gonzalez', 'Timbrado', 'Recepción', 'asignado'),
(219, 'E14704', 'Guadalupe Montserrat', 'Bautista', 'Torres', 'Inocuidad', 'Aux inocuidad', 'activo'),
(220, 'E14705', 'Enrique Samuel', 'Barajas', 'Morales', 'Inocuidad', 'Responsable Inouidad campo', 'activo'),
(221, 'E14697', 'Arlette Denisse', 'Gonzalez', 'Linares', 'Nominas', 'Nominas', 'asignado'),
(222, 'E9572', 'Luis Eduardo', 'Hernandez', 'Vazquez', 'Compras', 'Devoluciones', 'asignado'),
(223, 'E9580', 'Julio Cesar', 'Cejudo', 'Hernandez', 'Produccion', 'Produccion', 'asignado'),
(224, 'E9573', 'Mayra Susana', 'Ramirez', 'Lara', 'Contabilidad', 'Contabilidad', 'asignado'),
(225, 'E9579', 'Fatima Ivanna', 'Velazquez', 'Perez', 'Fiscal', 'Aux Fiscal', 'asignado');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresas`
--

CREATE TABLE `empresas` (
  `id` int(11) NOT NULL,
  `razon_social` varchar(200) NOT NULL,
  `nombre_comercial` varchar(200) NOT NULL,
  `rfc` varchar(13) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `empresas`
--

INSERT INTO `empresas` (`id`, `razon_social`, `nombre_comercial`, `rfc`, `status`) VALUES
(1, 'Moras Finas de sv de cv', 'Moras Finas', '1W3R5Y7U8I9O0', 1),
(2, 'Bayas Del Centro de sv de cv', 'Bayas del Centro', '1W2E4R5T6Y7U8', 1),
(3, 'Bioagricultura de sv de cv', 'Bioagricultura', '1Q2W3E4R5T6Y7', 1),
(4, 'Lugar Agricola de sv de cv', 'Lugar Agricola', '0PO98IU76YT5R', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `equipos`
--

CREATE TABLE `equipos` (
  `id` bigint(20) NOT NULL,
  `equipo` text NOT NULL,
  `marca` text NOT NULL,
  `modelo` text NOT NULL,
  `no_economico` varchar(50) NOT NULL,
  `ns` text NOT NULL,
  `tag` text NOT NULL,
  `url_factura` text DEFAULT NULL,
  `foto` varchar(250) DEFAULT NULL,
  `empresa_pertenece` text DEFAULT NULL,
  `centro_coste` text DEFAULT NULL,
  `fecha_baja` timestamp NULL DEFAULT NULL,
  `documento_baja` text DEFAULT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` text NOT NULL DEFAULT 'disponible'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `equipos`
--

INSERT INTO `equipos` (`id`, `equipo`, `marca`, `modelo`, `no_economico`, `ns`, `tag`, `url_factura`, `foto`, `empresa_pertenece`, `centro_coste`, `fecha_baja`, `documento_baja`, `fecha_creacion`, `status`) VALUES
(1, 'LAPTOP', 'LENOVO', 'L15', 'COR-L-PF35L5B1-01-L', 'PF35L5B1', 'pf35l5b1', '/uploads/activos/factura/aaa1139d-bf57-4dc7-9ac2-4a4294b6d8461000000000xx0_2025-04-08_183045.pdf', 'uploads/activos/foto/cor-l-pf35l5b1-01-l_2025-04-01_175645.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', NULL, '0000-00-00 00:00:00', 'asignado'),
(2, 'LAPTOP', 'DELL', 'VOSTRO 15', 'COR-D-ST4GMKJ-05-L', 'ST4GMKJ', 'ST4GMKJ', '/uploads/activos/factura/23431a1a-3f7d-46d8-8159-c4ae49cbae741000000000xx0_2025-04-08_203644.pdf', 'uploads/activos/foto/cor-d-st4gmkj-05-l_2025-04-01_174306.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(3, 'LAPTOP', 'LENOVO', 'E16 GEN1', 'COR-D-2G7SNS3-03-L', '21JU-000CLM', 'PF-4NARD1', '/uploads/activos/factura/c7ffcf9c-2fcc-4c75-9d8c-7aa39ccb95a81000000000xx0_2025-04-08_185047.pdf', 'uploads/activos/foto/cor-l-pf4nard1-06-l_2025-04-01_175351.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(5, 'LAPTOP', 'LENOVO', 'LENOVO L14', 'COR-L-PF4D0TNZ-24-L', 'PF-4D0TNZ', 'PF-4D0TNZ', '/uploads/activos/factura/aaa1aa6a-a0cf-4b6e-ac63-83bde36f94881000000000xx0_2025-04-08_233200.pdf', 'uploads/activos/foto/cor-l-pf4d0tnz-24-l_2025-04-01_175252.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(6, 'LAPTOP', 'LENOVO', 'LENOVO L15', 'COR-L-PF358RCP-08-L', 'PF-358RCP', 'PF-358RCP', '/uploads/activos/factura/aaa1f14d-34e8-4da6-a653-85251e608e741000000000xx0_2025-04-08_192416.pdf', 'uploads/activos/foto/cor-l-pf358rcp-08-l_2025-04-01_175916.jpg', 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(7, 'LAPTOP', 'LENOVO', 'L15', 'COR-L-PF358TJJ-09-L', 'PF-358TJJ', 'PF-358TJJ', NULL, 'uploads/activos/foto/cor-l-pf358tjj-09-l_2025-04-01_175954.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(8, 'LAPTOP', 'LENOVO', 'L15', 'COR-L-PF39VHCM-07-L', '20U4SP96R00', 'PF39VHCM', NULL, 'uploads/activos/foto/cor-l-pf39vhcm-07-l_2025-04-01_175749.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(9, 'LAPTOP', 'LENOVO', 'LENOVOE16', 'COR-L-PF4QXBR7-15-L', 'PF4QXBR7', 'PF4QXBR7', NULL, 'uploads/activos/foto/cor-l-pf4qxbr7-15-l_2025-04-01_175613.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(10, 'Laptop', 'DELL', 'VOSTRO 15', 'COR-D-2G7SNS3-03-L', '5334117987', '2G7SNS3', '/uploads/activos/factura/aaa15458-3bdc-4b27-9867-52d7cfe29e301000000000xx0_2025-04-08_211326.pdf', 'uploads/activos/foto/cor-d-2g7sns3-03-l_2025-04-01_174131.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(11, 'LAPTOP', 'LENOVO', 'L15 GEN2', 'COR-L-PF4CVFBF-20-L', 'PF4CVBF', 'PF4CVBF', '/uploads/activos/factura/37812cfc-dba0-4d8a-8079-8af3a21580451000000000xx0_2025-04-08_195959.pdf', 'uploads/activos/foto/cor-l-pf4cvfbf-20-l_2025-04-01_175207.jpg', 'Bayas del Centro', 'BCEMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(12, 'LAPTOP', 'LENOVO', 'L15', 'COR-L-PF39VQ2H-18-L', 'PF-39VQ2H', 'PF-39VQ2H', '/uploads/activos/factura/180c8f18-6704-43e7-ac0e-bdbde0e298a61000000000xx0_2025-04-08_201552.pdf', 'uploads/activos/foto/cor-l-pf39vq2h-18-l_2025-04-01_175834.jpg', 'Bayas del Centro', 'BCEMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(13, 'LAPTOP', 'DELL', 'VOSTRO 15', 'COR-D-ST5T51QZ3-19-L', '12645910479', '5T51QZ3', '/uploads/activos/factura/b4e44a27-d65f-4386-b1c9-8fffafee1def1000000000xx0_2025-04-08_204924.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(14, 'Laptop', 'DELL', 'Vostro 14', 'COR-D-67Z96Z2-27-L', '13543172750', '67Z96Z2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'inactivo'),
(16, 'LAPTOP', 'DELL', 'NA', 'COR-D-STBMCS0Z3-17-L', '25296324591', 'BMCS0Z3', '/uploads/activos/factura/315d7f0a-6b90-46de-a902-721499de60511000000000xx0_2025-04-08_211632.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(17, 'Laptop', 'LENOVO', 'E16', 'COR-L-PF4NV2MV-28-L', 'PF-4NV2MV', 'PF-4NV2MV', '/uploads/activos/factura/f86c252a-ac95-4840-82f1-09ce67c570eb1000000000xx0_2025-04-08_211835.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(18, 'Desktop', 'DELL', 'Optiplex7080', 'COR-D-J9X7HB2-12-D', '41958836318', 'J9X7HB2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(19, 'Desktop', 'DELL', 'Optiplex 3050', 'COR-D-ST208VFK2-11-D', '4368468098', '208VFK2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(20, 'LAPTOP', 'LENOVO', 'L15', 'COR-L-PW05YF1E-04-L', 'PW05YF1E', 'PW05YF1E', '/uploads/activos/factura/aaa133ac-56bb-495a-ab39-ab977960c2551000000000xx0_2025-04-08_213222.pdf', 'uploads/activos/foto/cor-l-pw05yf1e-04-l_2025-04-01_180020.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(21, 'LAPTOP', 'DELL', 'VOSTRO 14', 'COR-D-8F40ZH3-26-L', '18328015767', '8F40ZH3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(24, 'Desktop', 'DELL', 'NA', 'COR-D-ST3G4B182-09-D', '7505039090', 'ST3G4B182', NULL, 'uploads/activos/foto/cor-d-st3g4b182-09-d_2025-04-01_180233.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(25, 'LAPTOP', 'LENOVO', 'NA', 'COR-L-PF4NDSFB-29-L', 'PF4NDSFB', 'PF4NDSFB', '/uploads/activos/factura/c7ffcf9c-2fcc-4c75-9d8c-7aa39ccb95a81000000000xx0_2025-04-08_185435.pdf', 'uploads/activos/foto/nom-l-pf4ndsfb-02-l_2025-04-01_181646.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(26, 'LAPTOP', 'LENOVO', 'NA', 'COR-L-PF2LCJSN-14-L', 'PF-2LCJSN', 'PF-2LCJSN', NULL, 'uploads/activos/foto/cor-l-pf2lcjsn-14-l_2025-04-01_175025.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(27, 'Desktop', 'DELL', 'Optiplex 9020', 'COR-D-ST3LGLR52-04-D', '7828025510', '3LGLR52', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(28, 'laptop', 'LENOVO', 'L14', 'COR-L-PF2LB380-10-L', 'PF-2LB380', 'PF-2LB380', NULL, 'uploads/activos/foto/cor-l-pf2lb380-10-l_2025-04-01_174837.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(29, 'Laptop', 'DELL', 'VOSTRO 14 3405', 'Nadsae', '37839368775', 'HDSKZT3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(30, 'LAPTOP', 'LENOVO', 'L15', 'COR-L-PF4CLBJM-21-L', '20X4SC4200', 'PF-4CL8BJM', '/uploads/activos/factura/00b7f5dd-83ea-41d0-8db5-3f42e5443e8f1000000000xx0_2025-04-08_200735.pdf', 'uploads/activos/foto/cor-l-pf4clbjm-21-l_2025-04-01_175127.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(31, 'Desktop', 'DELL', ' Optiplex 3060', 'COR-D-ST7HTQ9W2-07-D', '16315336082', '7HTQ9W2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(32, 'LAPTOP', 'Lenovo', 'ThinkPad E16', 'COR-L-PF4NC47P-11-L', 'PF4NC47P', 'PF-4NC47P', NULL, 'uploads/activos/foto/cor-l-pf4nc47p-11-l_2025-04-01_175433.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(33, 'LAPTOP', 'DELL', 'VOSTRO3400', 'COR-D-STC9NWMJ3-22-L', '26705736975', 'C9NWMJ3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(34, 'Desktop', 'DELL', 'Optiplex 3050', 'COR-D-GLJJBM2-01-D', 'GLJJBM2', 'GLJJBM2', NULL, 'uploads/activos/foto/cor-d-gljjbm2-01-d_2025-04-01_180155.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(35, 'LAPTOP', 'DELL', 'NA', 'COR-D-ST98ZZPZ3-12-L', 'ST98ZZPZ3', 'ST98ZZPZ3', '/uploads/activos/factura/b4e44a27-d65f-4386-b1c9-8fffafee1def1000000000xx0_2025-04-08_205033.pdf', 'uploads/activos/foto/cor-d-st98zzpz3-12-l_2025-04-01_174532.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(36, 'laptop', 'DELL', 'INSPIRON 15', 'COR-D-ST6ZVKDW3-23-L', '16230029396', '6ZVKDW3', '/uploads/activos/factura/10ea20a9-4ed8-4e73-9ec2-2f887919b0ea1000000000xx0_2025-04-08_202516.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(37, 'Laptop', 'DELL', 'Vostro 14', 'COR-D-9YR1RJ2-24-L', '21692322947', '9YR1RJ2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(38, 'Desktop', 'DELL', ' Optiplex 3060', 'COR-D-STHF8WZS2-08-D', '37932307490', 'STHF8WZS2', NULL, 'uploads/activos/foto/cor-d-sthf8wzs2-08-d_2025-04-01_181231.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(39, 'LAPTOP', 'DELL', 'VOSTRO 14', 'COR-D-H8SNHK3-29-L', '37537154211', 'H8SNHK3', '/uploads/activos/factura/37537154211_2025-04-09_191315.pdf', NULL, 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(40, 'Desktop', 'DELL', 'OPTIPLEX', 'COR-D-STGC47D42-10-D', '35561173538', 'GC47D42', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(41, 'Desktop', 'DELL', 'OPTIPLEX', 'COR-D-5N7R282-13-D', '12287653634', '5N7R282', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(42, 'DESKTOP', 'DELL', 'OPTIPLEX 3050', 'NOM-D-CLDFYJ2-05-D', '27413757326', 'CLDFYJ2  ', '/uploads/activos/factura/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_200700.pdf', 'uploads/activos/foto/nom-d-cldfyj2-05-d_2025-04-01_182521.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(43, 'DESKTOP', 'DELL', 'OPTIPLEX3060', 'NOM-D-3M5XYQ2-08-D', '7870585610', '3M5XYQ2', '/uploads/activos/factura/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_200125.pdf', 'uploads/activos/foto/nom-d-3m5xyq2-08-d_2025-04-01_181925.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(44, 'DESKTOP', 'NA', 'Ensamblada', 'NOM-E-ENSAMBLADA1- 17-D', 'ZMR-NOMINAS-XCASE', 'NOM-E-ENSAMBLADA1-17-D', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(45, 'DESKTOP', 'DELL', 'Optiplex 9020', 'NOM-D-1SK1P22-01-D', '3903506714', '1SK1P22', NULL, 'uploads/activos/foto/nom-d-1sk1p22-01-d_2025-04-01_181837.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(46, 'DESKTOP', 'DELL', 'VOSTRO 3471', 'NOM-D-7ZPJ7V3-15-D', '17396679567', '7ZPJ7V3', '/uploads/activos/factura/aaa1b66f-c781-4868-a1a0-628e945f06b71000000000xx0_2025-04-08_201409.pdf', 'uploads/activos/foto/nom-d-7zpj7v3-15-d_2025-04-01_182306.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(48, 'DESKTOP', 'DELL', 'VOSTRO', 'NOM-D-6G999R3-16-D', '14043701919', '6G999R3', '/uploads/activos/factura/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_152848.pdf', 'uploads/activos/foto/nom-d-6g999r3-16-d_2025-04-01_182147.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(49, 'LAPTOP', 'DELL', 'VOSTRO 14', 'NOM-D-2G6RVJ2-08-L', '43300201790', '2G6RVJ2', '/uploads/activos/factura/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_202145.pdf', 'uploads/activos/foto/nom-d-2g6rvj2-07-l_2025-04-01_181341.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(50, 'LAPTOP', 'DELL', 'VOSTRO 14', 'NOM-D-11BKHK3-05-L', '2256680163', '11BKHK3', NULL, 'uploads/activos/foto/nom-d-11bkhk3-05-l_2025-04-01_181406.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(51, 'DESKTOP', 'HP', 'HP', 'NOM-HP-8CG8502N08-20-D', '8CG8502N08', 'NA', '/uploads/activos/factura/318d5ba4-3e88-404e-bcec-c4be69414ff31000000000xx0_2025-04-08_202324.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(52, 'LAPTOP', 'DELL', 'INSPIRON 15', 'NOM-D-DWHHZT3-03-L', '30262481031', 'DWHHZT3', '/uploads/activos/factura/aaa1fc22-02d4-40fd-a9bb-d09e0a5df0581000000000xx0_2025-04-08_210652.pdf', 'uploads/activos/foto/nom-d-dwhhzt3-03-l_2025-04-01_181509.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(53, 'DESKTOP', 'DELL', 'OPTIPLEX3060', 'NOM-D-40G40T2-22-D', '8734190870', '40G40T2', '/uploads/activos/factura/aaa6121a-1f7d-45cc-a5b7-b96d0f7c901b_2025-04-08_232837.pdf', 'uploads/activos/foto/nom-d-40g40t2-22-d_2025-04-01_182354.jpg', 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(54, 'DESKTOP', 'DELL', 'VOSTRO 3471', 'NOM-D-2ZRXY03-10-D', '6516814179', '2ZRXY03', '/uploads/activos/factura/acb647c6-366a-7f40-9513-374932208212_2025-04-08_233003.pdf', 'uploads/activos/foto/nom-d-2zrxy03-10-d_2025-04-01_181859.jpg', 'Bayas del Centro', 'BCEMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(55, 'DESKTOP', 'DELL', 'INSPIRON', 'NOM-D-FQK0BZ2-06-D', '3425746354', 'FQK0BZ2', '/uploads/activos/factura/4f30693f-e127-465e-9e08-d43d91923491_2025-04-08_233151.pdf', 'uploads/activos/foto/nom-d-fqk0bz2-06-d_2025-04-01_182625.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(56, 'LAPTOP', 'DELL', 'VOSTRO 14', 'NOM-D-8TB4CL2-13-L', '19186456502', '8TB4CL2', '/uploads/activos/factura/d6d5d240-14d4-49f4-b342-524532e1f333_2025-04-08_233416.pdf', NULL, 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(57, 'DESKTOP', 'DELL', 'OPT 3090', 'NOM-D-7DJQWP3-11-D', '16056704775', '7DJQWP3', NULL, 'uploads/activos/foto/nom-d-7djqwp3-11-d_2025-04-01_182211.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(58, 'DESKTOP', 'DELL', 'VOSTRO 3090', 'NOM-D-F683NW3-09-D', '33028139955', 'F683NW3', '/uploads/activos/factura/aaa16691-bbd4-452f-b34f-36a5bff327b31000000000xx0_2025-04-08_203727.pdf', 'uploads/activos/foto/nom-d-f683nw3-09-d_2025-04-01_182549.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(59, 'DESKTOP', 'DELL', 'VOSTRO 3090', 'NOM-D-JVH99R3-21-D', '43262301855', 'JVH99R3', '/uploads/activos/factura/d6d5d240-14d4-49f4-b342-524532e1f333_2025-04-08_233640.pdf', 'uploads/activos/foto/nom-d-jvh99r3-21-d_2025-04-01_183050.jpg', 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(60, 'LAPTOP', 'DELL', 'VOSTRO', 'NOM-D-HC50PG3-07-L', 'NT2020MX029079', 'HC50PG3', NULL, 'uploads/activos/foto/nom-d-hc50pg3-07-l_2025-04-01_181545.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(61, 'DESKTOP', 'DELL', 'VOSTRO', 'NOM-D-56PNGT3-13-D', '11289794007', '56PNGT3', '/uploads/activos/factura/aaa1ec07-6afd-42e9-a835-54f1cfde52f71000000000xx0_2025-04-08_204229.pdf', 'uploads/activos/foto/nom-d-56pngt3-13-d_2025-04-01_182427.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(62, 'DESKTOP', 'DELL', 'OPTIPLEX 7050', 'NOM-D-JBJ3KQ2-04-D', '4.2056E+11', 'JBJ8KQ2', NULL, 'uploads/activos/foto/nom-d-jbj3kq2-04-d_2025-04-01_182956.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'inactivo'),
(63, 'DESKTOP', 'DELL', 'VOSTRO', 'NOM-D-75PNGT3-12-D', '15582892503', '75PNGT3', '/uploads/activos/factura/db017bdc-1080-4472-b538-524ed73a0cf21000000000xx0_2025-04-08_204754.pdf', 'uploads/activos/foto/nom-d-75pngt3-12-d_2025-04-01_182456.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(64, 'Laptop', 'LENOVO', 'L14', 'NOM-L-PF3DHJD3-09-L', '20X2-S2A300', 'PF-3DHJD3', '/uploads/activos/factura/abe4b758-9fbe-f84b-8e39-f49aee682be71000000000xx0_2025-04-08_205116.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(65, 'DESKTOP', 'DELL', 'OPTIPLEX 7050', 'NOM-D-5NFN282-07-D', '36131121290', '5NFN282', '/uploads/activos/factura/0ab28170-20ba-464b-b953-d850c8c1f8ac1000000000xx0_2025-04-08_205457.pdf', 'uploads/activos/foto/nom-d-5nfn282-07-d_2025-04-01_182103.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(66, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', 'NOM-D-7LXGT52-03-D', '16563477638', '7LXG752', NULL, 'uploads/activos/foto/nom-d-7lxgt52-03-d_2025-04-01_182234.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(67, 'LAPTOP', 'DELL', 'VOSTRO ', 'NOM-L-FD5SNS3-04-L', '33447630695', 'FD5SNS3', '/uploads/activos/factura/aaa15458-3bdc-4b27-9867-52d7cfe29e301000000000xx0_2025-04-08_205859.pdf', 'uploads/activos/foto/nom-l-fd5sns3-04-l_2025-04-01_181612.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(68, 'DESKTOP', 'DELL', 'OPTIPLEX 3090', 'NOM-D-1DYCWP3-14-D', '3021204999', '1DYQWP3', NULL, 'uploads/activos/foto/nom-d-1dycwp3-14-d_2025-04-01_181815.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(69, 'LAPTOP', 'LENOVO', 'THINKPAD', 'NOM-L-PF4NDY0L-01-L', 'PF4NDYOL', 'TP00149A', '/uploads/activos/factura/0d8aae90-9598-4383-9b05-a1ce205f59091000000000xx0_2025-04-08_232817.pdf', NULL, 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(70, 'LAPTOP', 'DELL', 'LATITUD 5440', 'NOM-D-F5GNCY3-10-L', '32982029643', 'F5GNCY3', '/uploads/activos/factura/767e0298-07ee-462c-ae72-f79a144da1141000000000xx0_2025-04-08_212410.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(71, 'DESKTOP', 'DELL', 'DELL VOSTRO', 'NOM-D-8VZ89R3-02-D', '9347882591', '8VZ89R3', '/uploads/activos/factura/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_152904.pdf', 'uploads/activos/foto/nom-d-8vz89r3-02-d_2025-04-01_182330.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(72, 'LAPTOP', 'LENOVO', 'LENOVO THINKPAD E14', 'NOM-L-PF4C2X6X-12-L', 'PF4C2X6X', '21E4-S09800', '/uploads/activos/factura/6cb29226-9aae-4a46-903d-9081ec22367e1000000000xx0_2025-04-08_212650.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(73, 'DESKTOP', 'NA', 'Ensamblada', 'NOM-E-ENSAMBLADA3-19-D', 'ZMR-NOMINAS-XCASE-TB', 'ZMR-NOMINAS-XCASE-TB', '/uploads/activos/factura/8daf171b-9cc6-41bd-beba-d401759624701000000000xx0_2025-04-08_213108.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(74, 'LAPTOP', 'LENOVO', 'LENOVO THINKPAD E14', 'NOM-L-PF4MAHFB-11-L', 'PF4MAHFB', '21JS000HLM', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(75, 'LAPTOP', 'DELL', 'DELL VOSTRO', 'NOM-D-FML5XN2-14-L', 'FML5XN2', 'FML5XN2', NULL, 'uploads/activos/foto/atm-d-fml5xn2-03-l_2025-04-01_185957.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(76, 'LAPTOP', 'DELL', 'DELL INSPIRON', 'NOM-D-CKD7QW3-15-L', '27352908003', 'CKD7QW3', '/uploads/activos/factura/10ea20a9-4ed8-4e73-9ec2-2f887919b0ea1000000000xx0_2025-04-08_202623.pdf', NULL, 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(77, 'LAPTOP', 'LENOVO', 'LENOVO THINKBOOK', 'NOM-D-PW0BMB81-16-L', '21KH00F5LM', 'PW0BMB81', '/uploads/activos/factura/3fbeeb7a-b8b0-46fb-a356-81fb0f79bf831000000000xx0_2025-04-08_213540.pdf', NULL, 'Bayas del Centro', 'BCEMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(78, 'DESKTOP', 'DELL', 'VOSTRO 220S', 'CDA-D-C2T1V52-02-D', '5145036373', 'C2T1V52', '/uploads/activos/factura/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_152917.pdf', 'uploads/activos/foto/cda-d-c2t1v52-02-d_2025-04-01_184738.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(79, 'LAPTOP', 'DELL', 'VOSTRO 14', 'CDA-D-25FX5L2-01-L', '25FX5L2', '25FX5L2', NULL, 'uploads/activos/foto/cda-d-25fx5l2-01-l_2025-04-01_183854.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(80, 'LAPTOP', 'DELL', 'VOSTRO 14', 'CDA-D-7CH9TJ2-13-L', '29858783497', '7CH97J2', NULL, 'uploads/activos/foto/cda-d-7ch9tj2-13-l_2025-04-01_183819.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(81, 'LAPTOP', 'DELL', 'DELL VOSTRO', 'CDA-D-6PGGDW3-10-L', '6PGGDW3', '6PGGDW3', NULL, 'uploads/activos/foto/cda-d-6pggdw3-10-l_2025-04-01_183603.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(82, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', 'CDA-D-1VDHQ22-01-D', '4052060714', '1V0HQ22', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(83, 'LAPTOP', 'DELL', 'VOSTRO 13', 'CDA-D-JH29MW2-05-L', '42390598178', 'JH29MW2', NULL, 'uploads/activos/foto/cda-d-jh29mw2-05-l_2025-04-01_184456.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(85, 'LAPTOP', 'DELL', 'VOSTRO 14', 'CDA-D-JJ3Y5L2-03-L', '42331576322', 'JJ3Y5L2', NULL, 'uploads/activos/foto/cda-d-jj3y5l2-03-l_2025-04-01_184523.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(86, 'LAPTOP', 'DELL', 'VOSTRO 14', 'CDA-D-C5S1RJ2-07-L', '2647083049', 'C5S1RJ2', NULL, 'uploads/activos/foto/cda-d-c5s1j2-07-l_2025-04-01_184103.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(87, 'LAPTOP', 'DELL', 'DELL VOSTRO', 'CDA-D-6ZW362-06-L', '6ZWW362', '6ZWW362', NULL, 'uploads/activos/foto/cda-d-6zw362-06-l_2025-04-01_183648.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(88, 'LAPTOP', 'DELL', 'VOSTRO14', 'CDA-D-CN64P03-02-L', 'CN64P03', 'CN64P03', NULL, 'uploads/activos/foto/cda-d-cn64p03-02-l_2025-04-01_184130.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(89, 'DESKTOP', 'DELL', 'OPTIPLEX 9020', 'CDA-D-3C6GJH2-03-D', '7266790550', '3C6GJH2', NULL, 'uploads/activos/foto/cda-d-3c6gjh2-03-d_2025-04-01_184704.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(92, 'LAPTOP', 'DELL', 'VOSTRO 13', 'CDA-D-DNLFWN2-12-L', 'DNLFWN2', 'DNLFWN2', NULL, 'uploads/activos/foto/cda-d-dnlfwn2-12-l_2025-04-01_184205.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(93, 'LAPTOP', 'LENOVO', 'NA', 'CDA-L-TP00121A-09-L', 'TP00121A', 'TP00121A', NULL, 'uploads/activos/foto/cda-l-tp00121a-09-l_2025-04-01_184607.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(94, 'DESKTOP', 'DELL', 'VOSTRO 220', 'ROMERO-D-BQJBXQ1-01-D', '25549195897', 'BQJBXQ1', '/uploads/activos/factura/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153023.pdf', 'uploads/activos/foto/romero-d-bqjbxq1-01-d_2025-04-01_185227.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(97, 'LAPTOP', 'DELL', 'VOSTRO 14', 'ROMERO-D-6286811870-01-L', '6286811870', 'N/A', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(98, 'DESKTOP', 'DELL', 'VOSTRO 220', 'ODA-D-CJK2SW1-01-D', '27303968449', 'CJK25W1', '/uploads/activos/factura/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153151.pdf', 'uploads/activos/foto/oda-d-cjk2sw1-01-d_2025-04-01_184933.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(99, 'DESKTOP', 'HP', 'N/A', 'ODA-H-8CG8502MRN-02-D', '8CG8502MRN', 'N/A', NULL, 'uploads/activos/foto/oda-h-8cg8502mrn-02-d_2025-04-01_185048.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(100, 'LAPTOP', 'DELL', 'VOSTRO', 'ZAPOTE-D-1C73P03-02-L', '2914306131', '1C73P03', NULL, 'uploads/activos/foto/zapote-d-1c73p03-02-l_2025-04-01_185355.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(101, 'Laptop', 'DELL', 'VOSTRO 3458', 'ZAPOTE-D-3TR4MC2-01-L', '8329431314', '3TR4MC2', NULL, 'uploads/activos/foto/whatsapp-image-2025-05-07-at-122323-pm_2025-05-26_200409.jpeg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(102, 'DESKTOP', 'HP', 'NA', 'ARIO-H-8CG90149J5-01-D', '8cg90149j5', 'NA', NULL, 'uploads/activos/foto/ario-h-8cg90149j5-01-d_2025-04-01_183444.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(103, 'LAPTOP', 'DELL', 'NA', 'ARIO-D-3LNCT32-01-L', '7839365438', '3LNCT32', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(104, 'DESKTOP', 'DELL', 'OptiPlex 3020M', 'ARIO-D-HBXGW52-02-D', '37726643126', 'HBXGW52', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(105, 'DESKTOP', 'DELL', 'VOSTRO 260', 'LOMA-D-3LPYMM1-01-D', '7843742713', '3LPYMM1', '/uploads/activos/factura/4d87b64c-b92f-4895-b7d4-800b7fe13473_2025-04-11_153219.pdf', 'uploads/activos/foto/loma-d-3lpymm1-01-d_2025-04-01_184852.jpg', 'Moras Finas', 'MFIMOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(106, 'DESKTOP', 'DELL', 'OPTIPLEX ', 'AHL-D-88HBJ13-01-D', '88HBJ13', '88HBJ13', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(107, 'DESKTOP', 'DELL', 'OPTIPLEX 7030', 'AHL-D-CLN9YJ2-02-D', 'CLN9YJ2', 'CLN9YJ2', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(108, 'DESKTOP', 'DELL', 'VOSTRO 7050', 'AHL-D-3C9FJH2-03-D', '3C9FJH2', '3C9FJH2', NULL, 'uploads/activos/foto/211_2025-04-01_194440.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(109, 'DESKTOP', 'DELL', 'OPTIPLEX 7050', 'AHL-D-CS87GQ2-04-D', 'CS87GQ2', 'CS87GQ2', NULL, 'uploads/activos/foto/whatsapp-image-2025-04-01-at-123743-pm_2025-05-26_200647.jpeg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(110, 'DESKTOP', 'DELL', 'optiplex 7050', 'AHL-D-209XFK2-05-D', '209XFK2', '209XFK2', NULL, 'uploads/activos/foto/209_2025-04-01_194248.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(111, 'DESKTOP', 'DELL', 'OPTIPLEX 3040', 'ATM-D-G79HSD2-02-D', 'G79HHSD2', 'G79HHSD2', NULL, 'uploads/activos/foto/atm-d-g79hsd2-02-d_2025-04-01_190606.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(112, 'LAPTOP', 'DELL', 'VOSTRO 14', 'ATM-D-4NT2BL2-02-L', '4NT2BL2', '4NT2BL2', NULL, 'uploads/activos/foto/atm-d-4nt2bl2-02-l_2025-04-01_185747.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(113, 'LAPTOP', 'DELL', 'INSPIRON 15 3000', 'ATM-D-12D5PH3-09-L', '12D5PH3', '12D5PH3', NULL, 'uploads/activos/foto/atm-d-12d5ph3-09-l_2025-04-01_185906.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(114, 'LAPTOP', 'DELL', 'NA', 'ATM-D-57FCHK3-08-L', '57FCHK3', '57FCHK3', '/uploads/activos/factura/aaa1e682-c5df-4e45-bc62-5828f854331a_2025-04-09_191801.pdf', 'uploads/activos/foto/atm-d-57fchk3-08-l_2025-04-01_185936.jpg', 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(115, 'LAPTOP', 'DELL', 'INSPIRON 15', 'ATM-D-7LKBJ22-04-L', '7LKBJ22', '7LKBJ22', NULL, 'uploads/activos/foto/atm-d-7lkbj22-04-l_2025-04-01_185823.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(116, 'LAPTOP', 'DELL', 'VOSTRO', 'ATM-D-HBHG2F2-05-L', 'HBHG2F', 'HBHG2F', NULL, 'uploads/activos/foto/atm-d-hbhg2f2-05-l_2025-04-01_190118.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(117, 'LAPTOP', 'LENOVO ', 'L14', 'ATM-L-PF3DHR5S-01-L', 'PF3DHR5S', 'PF3DHR5S', NULL, 'uploads/activos/foto/atm-l-pf3dhr5s-01-l_2025-04-01_190343.jpg', NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(119, 'LAPTOP', 'DELL', 'NA', 'ATM-D-9Y1DJK3-07-L', '9Y1DJK3', '9Y1DJK3', '/uploads/activos/factura/aaa1e682-c5df-4e45-bc62-5828f854331a_2025-04-09_191834.pdf', 'uploads/activos/foto/atm-d-9y1djk3-07-l_2025-04-01_185843.jpg', 'Bioagricultura', 'BIOJOAA', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(120, 'LAPTOP', 'LENOVO ', 'E14', 'EPA-L-PF4QSN0R-01-L', 'PF4QSN0R', 'PF4QSN0R', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'inactivo'),
(121, 'LAPTOP', 'DELL', 'VOSTRO 3515', 'EPA-D-JK3SNS3-02-L', 'JK3SNS3', 'JK3SNS3', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(122, 'IMPRESORA', 'HP', 'MFP E62655', 'COR-HP-MFPE62655-02-I', '33620681', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(123, 'IMPRESORA', 'BROTHER', 'DCP-T300', 'COR-B-DCPT300-03-I', 'V64049B7H186186', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'asignado'),
(124, 'IMPRESORA', 'BROTHER', 'DCP-T500W', 'COR-B-DCPT500W-04-I', 'U64050F5H824211', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(125, 'IMPRESORA', 'BROTHER', 'DCP-T520W', 'COR-B-DCPT520W-05-I', 'U66053M0H192056', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(126, 'IMPRESORA', 'BROTHER', 'DCP-L5600DN', 'COR-B-DCPLL5660DN-01-I', 'U66654H3N154204', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(127, 'IMPRESORA', 'RICOH', '5200', 'NOM-R-SP5200S-04-I', 'C86031523', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(128, 'IMPRESORA', 'BROTHER', 'MFC-T800W', 'NOM-B-MFCT800W-06-I', 'U64052H5H988429-1', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(130, 'IMPRESORA', 'RICOH', '5210', 'NOM-R-SF5210S-05-I', 'NA-1', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(131, 'IMPRESORA', 'BROTHER', 'DCP-L5660DN', 'NOM-B-DCPL5660DN-02-I', 'U66654G3N132021', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(132, 'ESCANER', 'HP ', 'SCANJET HP PRO 3000 S2', 'NOM-HP-PRO3000S2-01-E', 'NA-2', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(133, 'ESCANER', 'HP', 'ESCANER HP SCANJET PRO 2000 S2', 'NOM-HP-PRO2000S2-02-E', 'NA-3', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(134, 'IMPRESORA', 'BROTHER', 'MFC-L5900DW', 'NOM-B-MFCL5900DW-03-I', 'U64052H5H988429-2', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(135, 'IMPRESORA', 'BROTHER', 'HL-1212W', 'NOM-B-HL1212W-03-I', 'NA-4', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(136, 'IMPRESORA', 'BROTHER', 'DCPT-520W', 'CDA-B-DCPT520W-01-I', 'U66053M0H192020', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(137, 'IMPRESORA', 'BROTHER', 'DCP-T520W', 'CDA-B-DCPT520W-03-I', 'U6605M0H192061', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(138, 'IMPRESORA', 'HP', 'M428FDW', 'CDA-H-M428DFW-02-I', 'CNDRQ7D3SZ', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(139, 'IMPRESORA', 'BROTHER', 'T520W', 'CDA-B-DCPT310W-04-I', 'NA-6', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(140, 'IMPRESORA', 'HP', 'MFPM428DW', 'ROMERO-HP-MFPM428DW-02-I', 'CNDRQ7R0NY', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(141, 'IMPRESORA', 'BROTHER', 'DCP-T510W', 'ROMERO-B-DCP-1617NW-01-I', 'U65052C8H380114', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(142, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', 'ODA-B-DCP1617NW-01-I', 'V63980E8N4833054', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(143, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', 'ODA-B-DCP1617NW-02-I', 'U63980A8N345511', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(144, 'IMPRESORA', 'HP', 'MFPM428DW', 'ZAPOTE-H-MFPM428FDW-01-I', 'CNDRQ7R0NC', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(145, 'IMPRESORA', 'BROTHER', 'HL-1212W', 'ARIO-B-HL1212W-01-I', 'U63982D0N607036', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(146, 'IMPRESORA', 'SAMSUNG', 'ML-1915', 'ARIO-S-ML195-02-I', 'Z2LDBKE2500512V', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(147, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', 'LOMA-B-DCP1617NW-01-I', 'U63980C9N941250', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(148, 'IMPRESORA', 'BROTHER', 'MFC-L5900DW', 'AHL-B-MFCL5900DW-01-I', 'U64203K2N175312', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(149, 'IMPRESORA', 'BROTHER', 'DCP-1617NW', 'ATM-B-DCP1617NW-01-I', 'U63980A345511', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(150, 'IMPRESORA', 'HP', 'MFPE52645', 'ATM-HP-MFPE52645-02-I', 'NA-5', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(151, 'IMPRESORA', 'BROTHER', 'MFC-L5900DW', 'EPA-B-MFCL5900DW-01-I', 'CNB6H871GY', 'NA', NULL, NULL, NULL, '', '0000-00-00 00:00:00', 'null', '0000-00-00 00:00:00', 'disponible'),
(153, 'Laptop', 'Lenovo', 'L15', 'CORD-L-PF390DJY-13-L', 'PF39QDJY', '20U4S86R00', '/uploads/activos/factura/aaa133ac-56bb-495a-ab39-ab977960c2551000000000xx0_2025-04-08_213438.pdf', NULL, 'Moras Finas', 'MFIMOAA', NULL, NULL, '0000-00-00 00:00:00', 'disponible'),
(154, 'Laptop', 'LENOVO', 'THINKPAD L15', 'COR-L-PF2LC2V3-25-L', 'PF2LC2V3', 'PF2LC2V3', '/uploads/activos/factura/aaa1117a-402f-4e38-bda8-a80e335890011000000000xx0_2025-04-08_230907.pdf', NULL, 'Bioagricultura', 'BIOJOAA', NULL, NULL, '0000-00-00 00:00:00', 'disponible'),
(155, 'Laptop', 'LENOVO', 'THINKPAD L15', 'COR-D-PF4NDHKT-02-L', 'PF4NDHKT', 'PF4NDHKT', '/uploads/activos/factura/aaa1117a-402f-4e38-bda8-a80e335890011000000000xx0_2025-04-08_231230.pdf', NULL, 'Bioagricultura', 'BIOJOAA', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(163, 'Desktop', 'NA', 'Ensamblada', 'NOM-E-ENSAMBLADA2-18-D', 'NOM-E-ENSAMBLADA2-18-D', 'NOM-E-ENSAMBLADA2-18-D', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(164, 'Desktop', 'DELL', 'OPTIPLEX', 'COR-D-ST20BVFK2-02-D', '4373506946', '20BVFK2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(165, 'Laptop', 'DELL', 'VOSTRO', 'ROMERO-D-912NYH3-03-L', '19655984199', '912NYH3', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(168, 'Laptop', 'DELL', 'VOSTRO 3400', 'ODA-D-GF5QHK3-01-L', '33628827747', 'GF5QHK3', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(169, 'Laptop', 'DELL', 'VOSTRO', 'CDA-D-JG34LC2-14-L', '42331576322', 'JG34LC2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(171, 'Desktop', 'dell', 'Optiplex 3060', 'ODA-D-1W5J2T2-03-D', '4121030918', '1W5J2T2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(172, 'Laptop', 'DELL', 'VOSTRO 14', 'ROMERO-D-11B1BL2-05-L', '2255785958', '11B1BL2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(173, 'Laptop', 'DELL', 'VOSTRO 14', 'ROMERO-D-HD5KZTJ-06-L', '37833368775', 'HD5KZTJ', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(178, 'Laptop', 'DELL', 'VOSTRO 3090', 'ROMERO-D-9157P03-07-L', '19660264275', '9157P03', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(181, 'Laptop', 'DELL', 'VOSTRO', 'CDA-D-6Y478F-15-L', '6Y478F', '6Y478F', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(182, 'Desktop', 'DELL', 'OPTIPLEX 7040', 'AHL-D-5N5P282-06-D', '12284201090', '5N5P282', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(183, 'Desktop', 'DELL', 'OPTIPLEX 7050', 'ARIO-D-JBG1DD2-03-D', '42050930150', 'JBG1DD2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'disponible'),
(184, 'Desktop', 'DELL', 'OPTIPLEX', 'COR-D-ST4KY2RD2-06-D', '9973688582', '4KY2RD2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'disponible'),
(185, 'Desktop', 'DELL', 'OPTIPLEX', 'COR-D-3M2ZYQ2-14-D', '7865640074', '3M2ZYQ2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(187, 'Desktop', 'DELL', 'OPTIPLEX', 'ATM-D-C382V52-05-D', '2316357158', 'C382V52', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(190, 'Laptop', 'DELL', 'VOSTRO 14', 'ATM-D-GJL5XN2-10-L', '36012923534', 'GJL5XN2', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado'),
(191, 'Laptop', 'HP', 'HP 14', 'ATM-H-5CG92462SW-11-L', '5CG92462SW', '5CG92462SW', NULL, NULL, NULL, '', NULL, NULL, '0000-00-00 00:00:00', 'asignado');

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
-- Estructura Stand-in para la vista `historial_asigancion`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `historial_asigancion` (
`asignacion_id` bigint(20)
,`fecha_asignacion` varchar(10)
,`fecha_devolucion` varchar(10)
,`responsiva` text
,`ubicacion` text
,`tag` text
,`ns` text
,`modelo` text
,`marca` text
,`equipo` text
,`nombre` text
,`equipo_id` bigint(20)
,`usuario_id` bigint(20)
,`estado` text
,`no_economico` varchar(50)
,`empleado_id` varchar(11)
);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_equipo`
--

CREATE TABLE `historial_equipo` (
  `id` bigint(20) NOT NULL,
  `id_equipo` bigint(20) NOT NULL,
  `estado` text NOT NULL,
  `fecha_registro` date NOT NULL DEFAULT current_timestamp(),
  `motivo` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `historial_equipo_vista`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `historial_equipo_vista` (
`estado` text
,`fecha_registro` date
,`motivo` text
,`ns` text
,`tag` text
,`modelo` text
,`marca` text
,`equipo` text
,`no_economico` varchar(50)
);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `metodo_aplicacion`
--

CREATE TABLE `metodo_aplicacion` (
  `id` int(11) NOT NULL,
  `metodo` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `metodo_aplicacion`
--

INSERT INTO `metodo_aplicacion` (`id`, `metodo`, `status`) VALUES
(1, 'Foliar', 1),
(2, 'Drench', 1),
(3, 'Trampeo', 1),
(4, 'Herbicida', 1),
(5, 'Termonebulizacion', 1),
(6, 'Filtro', 1),
(7, 'Riego', 1),
(8, 'Preparacion de Tierras', 1),
(9, 'Enmienda', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `presentacion`
--

CREATE TABLE `presentacion` (
  `id` int(11) NOT NULL,
  `presentacion` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `presentacion`
--

INSERT INTO `presentacion` (`id`, `presentacion`, `status`) VALUES
(1, 'Willi', 1),
(2, 'Barril', 1),
(3, 'Garrafa', 1),
(4, 'Otro', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id_producto` int(11) NOT NULL,
  `id_sap` varchar(15) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `descripcion` text NOT NULL,
  `unidad_medida` varchar(50) NOT NULL COMMENT 'Unidad de medida del producto (ej. kg, litro, unidad)'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id_producto`, `id_sap`, `nombre`, `descripcion`, `unidad_medida`) VALUES
(1, '10000010', 'NP', 'Fertilizantes', 'Kilogramo'),
(2, '10000020', 'Tradecorp mn', 'Fertilizantes', 'Kilogramo'),
(3, '10000030', 'Fungifree', 'Fungicidas Bactericidas', 'Kilogramo'),
(4, '10000040', 'Chimal', 'Insecticidas', 'Kilogramo'),
(5, 'AG0346', 'Ultrasol 13-40-13 (uma violeta)', 'Fertilizantes', 'Kilogramo'),
(6, 'AG10001', 'Acadian', 'Fertilizantes', 'Litro'),
(7, 'AG10002', 'Acido citrico', 'Acidificante', 'Kilogramo'),
(8, 'AG10003', 'Acido Fosforico', 'Acidificante', 'Litro'),
(9, 'AG10004', 'Acido fulvico', 'Acidificante', 'Kilogramo'),
(10, 'AG10005', 'Actiwave', 'Fertilizantes', 'Litro'),
(11, 'AG10006', 'Agro k', 'Fertilizantes', 'Kilogramo'),
(12, 'AG10007', 'Agroplex b-mo', 'Fertilizantes', 'Litro'),
(13, 'AG10008', 'Algamix', 'Fertilizantes', 'Litro'),
(14, 'AG10009', 'Allgacel Prophos 0-20-0', 'Fertilizantes', 'Litro'),
(15, 'AG10010', 'Allganic Potassium', 'Fertilizantes', 'Kilogramo'),
(16, 'AG10011', 'Aminocel', 'Fertilizantes', 'Kilogramo'),
(17, 'AG10012', 'Aquacidal allicin plus', 'Insecticidas', 'Litro'),
(18, 'AG10013', 'Aquacidal dmg', 'Fertilizantes', 'Litro'),
(19, 'AG10014', 'Azufram', 'Acidificante', 'Kilogramo'),
(20, 'AG10015', 'Bactiva', 'Enmiendas de Suelo', 'Kilogramo'),
(21, 'AG10016', 'Balanceador de nitratos', 'Fertilizantes', 'Litro'),
(22, 'AG10017', 'Barrier', 'Fertilizantes', 'Litro'),
(23, 'AG10018', 'Barrier AO', 'Fertilizantes', 'Litro'),
(24, 'AG10019', 'Basacote plus 3M', 'Fertilizantes', 'Kilogramo'),
(25, 'AG10020', 'Basacote plus 6M', 'Fertilizantes', 'Kilogramo'),
(26, 'AG10021', 'Basfoliar Active', 'Fertilizantes', 'Litro'),
(27, 'AG10022', 'Basfoliar Active', 'Fertilizantes', 'Litro'),
(28, 'AG10023', 'Basfoliar Algae', 'Fertilizantes', 'Litro'),
(29, 'AG10024', 'Basfoliar Amino', 'Fertilizantes', 'Litro'),
(30, 'AG10025', 'Basfoliar Boro SL', 'Fertilizantes', 'Litro'),
(31, 'AG10026', 'Basfoliar Ca sl 17 ca', 'Fertilizantes', 'Litro'),
(32, 'AG10027', 'Basfoliar K', 'Fertilizantes', 'Kilogramo'),
(33, 'AG10028', 'Basfoliar Kelp', 'Fertilizantes', 'Litro'),
(34, 'AG10029', 'Basfoliar mg', 'Fertilizantes', 'Litro'),
(35, 'AG10030', 'Basfoliar PS', 'Fertilizantes', 'Kilogramo'),
(36, 'AG10031', 'Basfoliar Zn 75-flo', 'Fertilizantes', 'Litro'),
(37, 'AG10032', 'Bayfolan forte', 'Fertilizantes', 'Litro'),
(38, 'AG10033', 'Bea-sin', 'Insecticidas', 'Kilogramo'),
(39, 'AG10034', 'Bio 2 vital', 'Fertilizantes', 'Kilogramo'),
(40, 'AG10035', 'Bio 2 vital', 'Fertilizantes', 'Kilogramo'),
(41, 'AG10036', 'Bio Media', 'Fertilizantes', 'Kilogramo'),
(42, 'AG10037', 'Bio Soil', 'Fertilizantes', 'Litro'),
(43, 'AG10038', 'Bioactive', 'Fertilizantes', 'Litro'),
(44, 'AG10039', 'BioaminoAcid', 'Fertilizantes', 'Kilogramo'),
(45, 'AG10040', 'Biofert', 'Fertilizantes', 'Kilogramo'),
(46, 'AG10041', 'Biofish', 'Fertilizantes', 'Litro'),
(47, 'AG10042', 'Bioflora Magnesium', 'Fertilizantes', 'Litro'),
(48, 'AG10043', 'Bioflora Zinc', 'Fertilizantes', 'Litro'),
(49, 'AG10044', 'Biofrut', 'Fertilizantes', 'Kilogramo'),
(50, 'AG10045', 'Biolink 0-12-0', 'Fertilizantes', 'Kilogramo'),
(51, 'AG10046', 'Biomin Boron 1-0-0', 'Fertilizantes', 'Litro'),
(52, 'AG10047', 'Biomin Calcium', 'Fertilizantes', 'Litro'),
(53, 'AG10048', 'Biomin Copper', 'Fertilizantes', 'Litro'),
(54, 'AG10049', 'Biomin fe', 'Fertilizantes', 'Litro'),
(55, 'AG10050', 'Biomin Iron', 'Fertilizantes', 'Litro'),
(56, 'AG10051', 'Biomin Magnesium', 'Fertilizantes', 'Litro'),
(57, 'AG10052', 'Biomin Manganese 1-0-0', 'Fertilizantes', 'Litro'),
(58, 'AG10053', 'Biomin Zinc', 'Fertilizantes', 'Litro'),
(59, 'AG10054', 'Bioplanet MG-Plus', 'Fertilizantes', 'Kilogramo'),
(60, 'AG10055', 'Bioquitina', 'Fertilizantes', 'Kilogramo'),
(61, 'AG10056', 'Biorend', 'Fertilizantes', 'Litro'),
(62, 'AG10057', 'Bioshield-r', 'Fertilizantes', 'Litro'),
(63, 'AG10058', 'Biosoil', 'Fertilizantes', 'Litro'),
(64, 'AG10059', 'Biozyme', 'Fertilizantes', 'Litro'),
(65, 'AG10060', 'Blaukorn Classic', 'Fertilizantes', 'Kilogramo'),
(66, 'AG10061', 'Boro plus', 'Fertilizantes', 'Litro'),
(67, 'AG10062', 'Break thru', 'Coadyuvantes', 'Litro'),
(68, 'AG10063', 'Brexil mix', 'Fertilizantes', 'Kilogramo'),
(69, 'AG10064', 'Calbit C', 'Fertilizantes', 'Litro'),
(70, 'AG10065', 'Calcio 880', 'Fertilizantes', 'Litro'),
(71, 'AG10066', 'Ceration', 'Fertilizantes', 'Kilogramo'),
(72, 'AG10067', 'Citro Plus', 'Fertilizantes', 'Litro'),
(73, 'AG10068', 'Coron 25-0-0+0.5b', 'Fertilizantes', 'Litro'),
(74, 'AG10069', 'Cytopower organico 3-0-8', 'Fertilizantes', 'Litro'),
(75, 'AG10070', 'Diamond k premium 97', 'Fertilizantes', 'Kilogramo'),
(76, 'AG10071', 'Diatomix', 'Fertilizantes', 'Kilogramo'),
(77, 'AG10072', 'Dragon', 'Insecticidas', 'Kilogramo'),
(78, 'AG10073', 'Ducor Mix', 'Fertilizantes', 'Kilogramo'),
(79, 'AG10074', 'Eday', 'Insecticidas', 'Kilogramo'),
(80, 'AG10075', 'El compa', 'Insecticidas', 'Litro'),
(81, 'AG10076', 'Equitec', 'Fertilizantes', 'Litro'),
(82, 'AG10077', 'Erger', 'Fertilizantes', 'Litro'),
(83, 'AG10078', 'Euromag 27N (+4MgO) Calcareo', 'Fertilizantes', 'Kilogramo'),
(84, 'AG10079', 'Extracc-lt', 'Fertilizantes', 'Litro'),
(85, 'AG10080', 'Extracc-lt', 'Fertilizantes', 'Litro'),
(86, 'AG10081', 'Feligral', 'Fertilizantes', 'Litro'),
(88, 'AG10083', 'Ferrilene Trium', 'Fertilizantes', 'Kilogramo'),
(89, 'AG10084', 'Fertiazul (sulfato de cobre)', 'Fertilizantes', 'Kilogramo'),
(90, 'AG10085', 'Fertigro Fosforo +8-24-0', 'Fertilizantes', 'Litro'),
(91, 'AG10086', 'Fertigro Magnesio 4.0', 'Fertilizantes', 'Litro'),
(92, 'AG10087', 'Fertigro zinc', 'Fertilizantes', 'Litro'),
(93, 'AG10088', 'Fertilizante organico co-100', 'Fertilizantes', 'Litro'),
(94, 'AG10089', 'Fertimaiz', 'Fertilizantes', 'Kilogramo'),
(95, 'AG10090', 'Fertiman', 'Fertilizantes', 'Kilogramo'),
(96, 'AG10091', 'Fertix blend', 'Fertilizantes', 'Kilogramo'),
(97, 'AG10092', 'Fetrilon combi', 'Fertilizantes', 'Kilogramo'),
(98, 'AG10093', 'Fitoactiv', 'Fertilizantes', 'Litro'),
(99, 'AG10094', 'Fitobolic', 'Fertilizantes', 'Litro'),
(100, 'AG10095', 'Fitoclean d', 'Fertilizantes', 'Litro'),
(101, 'AG10096', 'Fitocuaje', 'Fertilizantes', 'Litro'),
(102, 'AG10097', 'Foliar blend', 'Fertilizantes', 'Litro'),
(103, 'AG10098', 'Fosfacel 800', 'Fertilizantes', 'Kilogramo'),
(104, 'AG10099', 'Fosfato Monoamonico MAP12-61-00 Agrigrow', 'Fertilizantes', 'Kilogramo'),
(105, 'AG10100', 'Fosfato Monoposasico MKP 00-52-34', 'Fertilizantes', 'Kilogramo'),
(106, 'AG10101', 'Fosfato Monoposasico MKP 00-52-34', 'Fertilizantes', 'Kilogramo'),
(107, 'AG10102', 'Fosfato Monopotasico MKP (Nutridrip-mkp', 'Fertilizantes', 'Kilogramo'),
(108, 'AG10103', 'Fosfato Monopotasico MKP 00-52-34 (Agri', 'Fertilizantes', 'Kilogramo'),
(109, 'AG10104', 'Fosforo de zinc', 'Fertilizantes', 'Kilogramo'),
(110, 'AG10105', 'Fosforo N34 max', 'Fertilizantes', 'Kilogramo'),
(111, 'AG10106', 'Fulvital', 'Fertilizantes', 'Kilogramo'),
(112, 'AG10107', 'Gabol Flowers', 'Fertilizantes', 'Litro'),
(113, 'AG10108', 'Gamma', 'Insecticidas', 'Litro'),
(114, 'AG10109', 'Genesys n force 8-0-0', 'Fertilizantes', 'Litro'),
(115, 'AG10110', 'GP Converted', 'Fertilizantes', 'Litro'),
(116, 'AG10111', 'Greenback suporg 0-0-52+18', 'Fertilizantes', 'Kilogramo'),
(117, 'AG10112', 'Greenback true 7.5-5-7.5', 'Fertilizantes', 'Kilogramo'),
(118, 'AG10113', 'Greenhow quelato (full mixb)', 'Fertilizantes', 'Kilogramo'),
(119, 'AG10114', 'Hakaphos calciadic', 'Fertilizantes', 'Kilogramo'),
(120, 'AG10115', 'Humistar', 'Fertilizantes', 'Kilogramo'),
(121, 'AG10116', 'Idai brotaverd', 'Fertilizantes', 'Litro'),
(122, 'AG10117', 'Idai brotaverd', 'Fertilizantes', 'Litro'),
(123, 'AG10118', 'Idai Ca Soil', 'Fertilizantes', 'Litro'),
(124, 'AG10119', 'Idai Ca Soil', 'Fertilizantes', 'Litro'),
(125, 'AG10120', 'Idai Fertireg', 'Fertilizantes', 'Litro'),
(126, 'AG10121', 'Idai K Plus', 'Fertilizantes', 'Litro'),
(127, 'AG10122', 'Idai Magnessium', 'Fertilizantes', 'Litro'),
(128, 'AG10123', 'Idai Phosphorum', 'Fertilizantes', 'Litro'),
(129, 'AG10124', 'Ixchel', 'Fertilizantes', 'Litro'),
(130, 'AG10125', 'Ixchel', 'Fertilizantes', 'Litro'),
(131, 'AG10126', 'Karidossano', 'Fertilizantes', 'Litro'),
(132, 'AG10127', 'Karidossano', 'Fertilizantes', 'Litro'),
(133, 'AG10128', 'Kelatex zinc AO', 'Fertilizantes', 'Kilogramo'),
(134, 'AG10129', 'Kelik ks1', 'Fertilizantes', 'Litro'),
(135, 'AG10130', 'Kendal Root', 'Fertilizantes', 'Litro'),
(136, 'AG10131', 'Kinetic', 'Coadyuvantes', 'Litro'),
(137, 'AG10132', 'K-tionic', 'Fertilizantes', 'Litro'),
(138, 'AG10133', 'Kumo', 'Coadyuvantes', 'Litro'),
(139, 'AG10134', 'Larusoil', 'Fertilizantes', 'Litro'),
(140, 'AG10135', 'Leafy green special 7-1-2', 'Fertilizantes', 'Kilogramo'),
(141, 'AG10136', 'Levadura', 'Atrayente', 'Kilogramo'),
(142, 'AG10137', 'Lidafol P-l', 'Fertilizantes', 'Litro'),
(143, 'AG10138', 'Lobi', 'Fertilizantes', 'Kilogramo'),
(144, 'AG10139', 'Magnum', 'Fertilizantes', 'Litro'),
(145, 'AG10140', 'Magriculture', 'Fertilizantes', 'Kilogramo'),
(146, 'AG10141', 'Mainstay calcio', 'Fertilizantes', 'Litro'),
(147, 'AG10142', 'Manni-plex vegetable', 'Fertilizantes', 'Litro'),
(148, 'AG10143', 'Mar y Tierra .5-0-1', 'Fertilizantes', 'Litro'),
(149, 'AG10144', 'Mar y Tierra 2.5-2-1', 'Fertilizantes', 'Litro'),
(150, 'AG10145', 'Mar y Tierra 3-2-2', 'Fertilizantes', 'Litro'),
(151, 'AG10146', 'Mar y Tierra 4-2-2', 'Fertilizantes', 'Litro'),
(152, 'AG10147', 'Mar y Tierra 4-6-1', 'Fertilizantes', 'Litro'),
(153, 'AG10148', 'Mar y Tierra 5-1-1', 'Fertilizantes', 'Litro'),
(154, 'AG10149', 'Mar y Tierra 5-3-2', 'Fertilizantes', 'Litro'),
(155, 'AG10150', 'Mar y Tierra Fe 1-0-0', 'Fertilizantes', 'Litro'),
(156, 'AG10151', 'Mar y tierra mg', 'Fertilizantes', 'Litro'),
(157, 'AG10152', 'Mar y Tierra Zn 1-0-0', 'Fertilizantes', 'Litro'),
(158, 'AG10153', 'Mastersoil', 'Fertilizantes', 'Litro'),
(159, 'AG10154', 'Maxigrow Excel', 'Fertilizantes', 'Litro'),
(160, 'AG10155', 'Maximo 360', 'Fertilizantes', 'Kilogramo'),
(161, 'AG10156', 'Mc cream', 'Fertilizantes', 'Litro'),
(162, 'AG10157', 'Mc extra', 'Fertilizantes', 'Kilogramo'),
(163, 'AG10158', 'Megafol', 'Fertilizantes', 'Litro'),
(164, 'AG10159', 'Megafol', 'Fertilizantes', 'Litro'),
(165, 'AG10160', 'Metalosate Calcio', 'Fertilizantes', 'Kilogramo'),
(166, 'AG10161', 'Metalosate Calcio', 'Fertilizantes', 'Kilogramo'),
(167, 'AG10162', 'Metalosate Calcio Boro', 'Fertilizantes', 'Kilogramo'),
(168, 'AG10163', 'Metalosate Hierro', 'Fertilizantes', 'Kilogramo'),
(169, 'AG10164', 'Metalosate Multimineral', 'Fertilizantes', 'Kilogramo'),
(170, 'AG10165', 'Metalosate potasio', 'Fertilizantes', 'Kilogramo'),
(171, 'AG10166', 'Metalosate Zinc', 'Fertilizantes', 'Kilogramo'),
(172, 'AG10167', 'Micro Boro', 'Fertilizantes', 'Kilogramo'),
(173, 'AG10168', 'Micro Fierro (Amix fe)', 'Fertilizantes', 'Kilogramo'),
(174, 'AG10169', 'Micro Fierro (Ultrasol micro-rexene', 'Fertilizantes', 'Kilogramo'),
(175, 'AG10170', 'Micro Mix (Amix plus)', 'Fertilizantes', 'Kilogramo'),
(176, 'AG10171', 'Micro Mix CONV. UNIFICADO', 'Fertilizantes', 'Kilogramo'),
(177, 'AG10172', 'Micro Mix (rexene bsp mix)', 'Fertilizantes', 'Kilogramo'),
(178, 'AG10173', 'Micro Zinc (Amix zn)', 'Fertilizantes', 'Kilogramo'),
(179, 'AG10174', 'Micro Zinc rexene', 'Fertilizantes', 'Kilogramo'),
(180, 'AG10175', 'Mix mb', 'Fertilizantes', 'Litro'),
(181, 'AG10176', 'Molibion', 'Fertilizantes', 'Litro'),
(182, 'AG10177', 'Nitrato de calcio (fertisquisa)', 'Fertilizantes', 'Kilogramo'),
(183, 'AG10178', 'Nitrato de calcio (Nutridrip)', 'Fertilizantes', 'Kilogramo'),
(184, 'AG10179', 'Nitrato de calcio (CONV. UNIFICADO)', 'Fertilizantes', 'Kilogramo'),
(185, 'AG10180', 'Hydrospeed? CaB Max (Nitrato de calcio)', 'Fertilizantes', 'Kilogramo'),
(186, 'AG10181', 'Nitrato de Magnesio Agrigrow', 'Fertilizantes', 'Kilogramo'),
(187, 'AG10182', 'Hakaphos Base 7-12-40 nitrato de potasio', 'Fertilizantes', 'Kilogramo'),
(188, 'AG10183', 'Nitrato de potasio NKS UNIFICADO', 'Fertilizantes', 'Kilogramo'),
(189, 'AG10184', 'Nitrato de Potasio NKS 12-0-45+15 (gr', 'Fertilizantes', 'Kilogramo'),
(190, 'AG10185', 'Nitro extend con agrotain', 'Fertilizantes', 'Kilogramo'),
(191, 'AG10186', 'Nitrocel-45', 'Fertilizantes', 'Kilogramo'),
(192, 'AG10187', 'Nitrogen 14-0-0 Grower seccret', 'Fertilizantes', 'Kilogramo'),
(193, 'AG10188', 'Nitrogen 14-0-0 mar y tierra', 'Fertilizantes', 'Kilogramo'),
(194, 'AG10189', 'Np kelp', 'Fertilizantes', 'Litro'),
(195, 'AG10190', 'Nutrimax-avena', 'Fertilizantes', 'Kilogramo'),
(196, 'AG10191', 'Nutripellet', 'Enmiendas de Suelo', 'Kilogramo'),
(197, 'AG10192', 'Nutriplus 2.5-0-0', 'Fertilizantes', 'Litro'),
(198, 'AG10193', 'Oroboost', 'Insecticidas', 'Litro'),
(199, 'AG10194', 'Ospo-V55', 'Fertilizantes', 'Kilogramo'),
(200, 'AG10195', 'Peak MKP', 'Fertilizantes', 'Litro'),
(201, 'AG10196', 'Pepton 85/16', 'Fertilizantes', 'Kilogramo'),
(202, 'AG10197', 'Phyto Hormonal', 'Fertilizantes', 'Litro'),
(203, 'AG10198', 'Phyto Hormonal', 'Fertilizantes', 'Litro'),
(204, 'AG10199', 'Piloncillo', 'Fertilizantes', 'Kilogramo'),
(205, 'AG10200', 'PKR', 'Fertilizantes', 'Litro'),
(206, 'AG10201', 'Plant start', 'Fertilizantes', 'Litro'),
(207, 'AG10202', 'Plant start 8-3 1-4', 'Fertilizantes', 'Litro'),
(208, 'AG10203', 'Poliquel Zinc', 'Fertilizantes', 'Litro'),
(209, 'AG10204', 'Poly Sulfato', 'Fertilizantes', 'Kilogramo'),
(210, 'AG10205', 'Pow humus', 'Fertilizantes', 'Kilogramo'),
(211, 'AG10206', 'Powerplex', 'Fertilizantes', 'Litro'),
(212, 'AG10207', 'Profilm 60', 'Fertilizantes', 'Litro'),
(213, 'AG10208', 'Progibb', 'Fertilizantes', 'Kilogramo'),
(214, 'AG10209', 'Pro-K', 'Fertilizantes', 'Litro'),
(215, 'AG10210', 'Pureprotein-Dry 15-1-1', 'Fertilizantes', 'Kilogramo'),
(216, 'AG10211', 'Q Bacter', 'Enmiendas de Suelo', 'Litro'),
(217, 'AG10212', 'Quelato FullMix B', 'Fertilizantes', 'Kilogramo'),
(218, 'AG10213', 'Querkus', 'Fertilizantes', 'Litro'),
(219, 'AG10214', 'Quick sol', 'Fertilizantes', 'Litro'),
(220, 'AG10215', 'Quiver Calcio', 'Fertilizantes', 'Litro'),
(221, 'AG10216', 'Quiver magnesio', 'Fertilizantes', 'Litro'),
(222, 'AG10217', 'Quiver Magnesio', 'Fertilizantes', 'Litro'),
(223, 'AG10218', 'Quiver Potasio', 'Fertilizantes', 'Litro'),
(224, 'AG10219', 'Radifarm', 'Fertilizantes', 'Litro'),
(225, 'AG10220', 'Radigrow', 'Fertilizantes', 'Litro'),
(226, 'AG10221', 'Rapigro', 'Fertilizantes', 'Litro'),
(227, 'AG10222', 'Razor max', 'Fertilizantes', 'Kilogramo'),
(228, 'AG10223', 'Respuest', 'Fertilizantes', 'Litro'),
(229, 'AG10224', 'Retrosal', 'Fertilizantes', 'Litro'),
(230, 'AG10225', 'Roca Fosforica', 'Enmiendas de Suelo', 'Kilogramo'),
(231, 'AG10226', 'Rooter', 'Fertilizantes', 'Litro'),
(232, 'AG10227', 'Rooting', 'Fertilizantes', 'Litro'),
(233, 'AG10228', 'Rooting', 'Fertilizantes', 'Litro'),
(234, 'AG10229', 'Roten max', 'Fertilizantes', 'Litro'),
(235, 'AG10230', 'Roten Max', 'Fertilizantes', 'Litro'),
(236, 'AG10231', 'Sea Weed Max', 'Fertilizantes', 'Kilogramo'),
(237, 'AG10232', 'Seawed Creme', 'Fertilizantes', 'Litro'),
(238, 'AG10233', 'Seawed Creme', 'Fertilizantes', 'Litro'),
(239, 'AG10234', 'Seaweed Max', 'Fertilizantes', 'Kilogramo'),
(240, 'AG10235', 'Selecto XL', 'Fertilizantes', 'Litro'),
(241, 'AG10236', 'Silicant', 'Fertilizantes', 'Litro'),
(242, 'AG10237', 'Soil Pro', 'Fertilizantes', 'Litro'),
(243, 'AG10238', 'Solu k1', 'Fertilizantes', 'Kilogramo'),
(244, 'AG10239', 'Solub 21', 'Fertilizantes', 'Kilogramo'),
(245, 'AG10240', 'Solub 45', 'Fertilizantes', 'Kilogramo'),
(246, 'AG10241', 'Solubor', 'Fertilizantes', 'Kilogramo'),
(247, 'AG10242', 'solucros', 'Fertilizantes', 'Kilogramo'),
(248, 'AG10243', 'Starfluid 700 (thiosulfato de calcio)', 'Fertilizantes', 'Litro'),
(249, 'AG10244', 'Starkopp', 'Fertilizantes', 'Litro'),
(250, 'AG10245', 'Storm', 'Fertilizantes', 'Kilogramo'),
(251, 'AG10246', 'Sulfato de amonio', 'Fertilizantes', 'Kilogramo'),
(252, 'AG10247', 'Sulfato de Amonio (univex)', 'Fertilizantes', 'Kilogramo'),
(253, 'AG10248', 'Sulfato de magnesio', 'Fertilizantes', 'Kilogramo'),
(254, 'AG10249', 'Sulfato de Magnesio (Sulmag)', 'Fertilizantes', 'Kilogramo'),
(255, 'AG10250', 'Sulfato de potasio', 'Fertilizantes', 'Kilogramo'),
(256, 'AG10251', 'Sulfato de Potasio (Agrigrow)', 'Fertilizantes', 'Kilogramo'),
(257, 'AG10252', 'Sulfato de potasio (Fertiquisa)', 'Fertilizantes', 'Kilogramo'),
(258, 'AG10253', 'Sulfato de potasio (Nutridrip)', 'Fertilizantes', 'Kilogramo'),
(259, 'AG10254', 'Sulfato de Zinc', 'Fertilizantes', 'Kilogramo'),
(260, 'AG10255', 'Sulfo Calcio', 'Insecticidas', 'Litro'),
(261, 'AG10256', 'Sumaialpha XL', 'Acaricidas', 'Litro'),
(262, 'AG10257', 'Superfosfato calcio simple g', 'Fertilizantes', 'Kilogramo'),
(263, 'AG10258', 'Supersoil', 'Fertilizantes', 'Litro'),
(264, 'AG10259', 'Thiosul Calcio', 'Fertilizantes', 'Litro'),
(265, 'AG10260', 'Thiosul potasio', 'Fertilizantes', 'Litro'),
(266, 'AG10261', 'Thiosul potasio', 'Fertilizantes', 'Litro'),
(267, 'AG10262', 'Thompzar', 'Insecticidas', 'Litro'),
(268, 'AG10263', 'Tradebor', 'Fertilizantes', 'Litro'),
(269, 'AG10264', 'Tradecorp mn', 'Fertilizantes', 'Kilogramo'),
(270, 'AG10265', 'Trazex AO', 'Fertilizantes', 'Kilogramo'),
(271, 'AG10266', 'Tri-fol', 'Acidificante', 'Litro'),
(272, 'AG10267', 'Trinar CS', 'Fertilizantes', 'Litro'),
(273, 'AG10268', 'Ultracid c10', 'Fertilizantes', 'Litro'),
(274, 'AG10269', 'Ultrasol NKS plus', 'Fertilizantes', 'Kilogramo'),
(275, 'AG10270', 'Universal 0-0-1', 'Fertilizantes', 'Litro'),
(276, 'AG10271', 'Urea', 'Fertilizantes', 'Kilogramo'),
(277, 'AG10272', 'urea acida', 'Fertilizantes', 'Litro'),
(278, 'AG10273', 'Vainilla Mitla', 'Fertilizantes', 'Litro'),
(279, 'AG10274', 'Vegex Fos', 'Coadyuvantes', 'Litro'),
(280, 'AG10275', 'Vegex Fos', 'Coadyuvantes', 'Litro'),
(281, 'AG10276', 'Vegex kuneka', 'Insecticidas', 'Litro'),
(282, 'AG10277', 'Verachem', 'Fertilizantes', 'Kilogramo'),
(283, 'AG10278', 'Vernum', 'Fertilizantes', 'Litro'),
(284, 'AG10279', 'Viva', 'Fertilizantes', 'Litro'),
(285, 'AG10280', 'Wiserganic', 'Fertilizantes', 'Litro'),
(286, 'AG10281', 'Wiserganic', 'Fertilizantes', 'Litro'),
(287, 'AG10282', 'Wiserganic', 'Fertilizantes', 'Litro'),
(288, 'AG10283', 'Wiserganic 3-2-2', 'Fertilizantes', 'Litro'),
(289, 'AG10284', 'Yara milla complex', 'Fertilizantes', 'Kilogramo'),
(290, 'AG10285', 'Yarabela nitromag', 'Fertilizantes', 'Kilogramo'),
(291, 'AG10286', 'Yaramila Tristan (unik 16)', 'Fertilizantes', 'Kilogramo'),
(292, 'AG10287', 'Fosforo phosphorus 0-9-0 (grower secret)', 'Fertilizantes', 'Kilogramo'),
(293, 'AG10288', 'Multimicros oba organica', 'Fertilizantes', 'Litro'),
(294, 'AG10289', 'brexil fierro', 'Fertilizantes', 'Kilogramo'),
(295, 'AG10290', 'Sulfato de magnesio heptahidratado', 'Fertilizantes', 'Kilogramo'),
(296, 'AG10291', 'Sulfato de fierro 21% heptahidratado ii-', 'Fertilizantes', 'Kilogramo'),
(297, 'AG10292', 'Nitrato de calcio nansa', 'Fertilizantes', 'Kilogramo'),
(298, 'AG10293', 'Sulfato de magnesio heptahidratado nansa', 'Fertilizantes', 'Kilogramo'),
(299, 'AG10294', 'Perlita hortiperl tama?o rqc 30 l prueba', 'Fertilizantes', 'Kilogramo'),
(300, 'AG10295', 'Herbas Organicum Prote?na vegetal 3-2-2', 'Fertilizantes', 'Litro'),
(301, 'AG10296', 'Kelatex Ca+B', 'Fertilizantes', 'Kilogramo'),
(302, 'AG10297', 'Gran Nitro-Able 21 N: 21%, S: 24%', 'Fertilizantes', 'Kilogramo'),
(303, 'AG10298', 'Ducor fluid ultra 08-24-08 +mg0+AHF+AAP', 'Fertilizantes', 'Litro'),
(304, 'AG10299', 'Algae plus M&T 1-0-16', 'Fertilizantes', 'Kilogramo'),
(305, 'AG10300', 'Dry crumble 6-6-5 +8% CA', 'Fertilizantes', 'Kilogramo'),
(306, 'AG10301', 'Sulfato de Potasio Granular 0-0-50', 'Fertilizantes', 'Kilogramo'),
(307, 'AG10302', 'Blazer 90 WDG', 'Herbicidas', 'Kilogramo'),
(308, 'AG10303', 'Oba proteina vegetal', 'Fertilizantes', 'Litro'),
(309, 'AG10304', 'Oba calcio', 'Fertilizantes', 'Litro'),
(310, 'AG10305', 'Oba potasio', 'Fertilizantes', 'Litro'),
(311, 'AG10306', 'Oba organica', 'Fertilizantes', 'Litro'),
(312, 'AG10307', 'Oba bio estil ultra', 'Fertilizantes', 'Litro'),
(313, 'AG10308', 'Oba ADP ultra', 'Fertilizantes', 'Litro'),
(314, 'AG10309', 'Oba arranque desarrollo', 'Fertilizantes', 'Litro'),
(315, 'AG10310', 'Mar y tierra fulvic plus', 'Fertilizantes', 'Kilogramo'),
(316, 'AG10311', 'Mar y tierra humik plus', 'Fertilizantes', 'Kilogramo'),
(317, 'AG10312', 'Mar y tierra amino plus', 'Fertilizantes', 'Kilogramo'),
(318, 'AG10314', 'Basfoliar mg-flo', 'Fertilizantes', 'Litro'),
(319, 'AG10315', 'Gran sulfato de Amonio estandar 21-0-0+2', 'Fertilizantes', 'Kilogramo'),
(320, 'AG10316', 'Nitam-KS N:32%+ k2o: 2%+ S:2%', 'Fertilizantes', 'Kilogramo'),
(321, 'AG10317', 'Tierra fertil 5-7-1', 'Fertilizantes', 'Litro'),
(322, 'AG10318', 'Ducor fluid N 32', 'Fertilizantes', 'Litro'),
(323, 'AG10319', 'Inkabor de fenumex', 'Fertilizantes', 'Kilogramo'),
(324, 'AG10320', 'Nutriphite magnum bioestimulante', 'Fertilizantes', 'Litro'),
(325, 'AG10321', 'Nutriphite plus P + K', 'Fertilizantes', 'Litro'),
(326, 'AG10322', 'Hakaphos violeta', 'Fertilizantes', 'Kilogramo'),
(327, 'AG10323', 'Hakaphos naranja', 'Fertilizantes', 'Kilogramo'),
(328, 'AG10324', 'ISM Biofertil NPK', 'Fertilizantes', 'Litro'),
(329, 'AG10325', 'brexil zinc', 'Fertilizantes', 'Kilogramo'),
(330, 'AG10326', 'Micro Manganeso rexene', 'Fertilizantes', 'Kilogramo'),
(331, 'AG10327', 'Cloruro de potasio', 'Fertilizantes', 'Kilogramo'),
(332, 'AG10328', 'Allgacell Nitrogen 16-0-0', 'Fertilizantes', 'Kilogramo'),
(333, 'AG10329', 'Keylamax CalBor organico 3-0-0', 'Fertilizantes', 'Kilogramo'),
(334, 'AG10330', 'Agrokelp', 'Fertilizantes', 'Litro'),
(335, 'AG10331', 'Ultrasol berries KP 03-42-34', 'Fertilizantes', 'Kilogramo'),
(336, 'AG10332', 'Ultrasol SOP', 'Fertilizantes', 'Kilogramo'),
(337, 'AG10333', 'Uma color gris 7-12-40', 'Fertilizantes', 'Kilogramo'),
(338, 'AG10334', 'Uma tec 40-0-08 DMPP', 'Fertilizantes', 'Kilogramo'),
(339, 'AG10335', 'Ultrasol MAP prop (12-50-7.5+b+zinc)', 'Fertilizantes', 'Kilogramo'),
(340, 'AG10336', 'Hakaphos rojo 18-18-18', 'Fertilizantes', 'Kilogramo'),
(341, 'AG10337', 'Keylamax Multimax organico 6-0-0', 'Fertilizantes', 'Kilogramo'),
(342, 'AG10338', 'Biofit Rtu  (innovak)', 'Enmiendas de Suelo', 'Kilogramo'),
(343, 'AG10339', 'Aceite cristal', 'Fertilizantes', 'Litro'),
(344, 'AG10340', 'Agro', 'Fertilizantes', 'Litro'),
(345, 'AG10341', 'Algamil Plus', 'Fertilizantes', 'Litro'),
(346, 'AG10342', 'Hakaphos calciadic 16-16-16', 'Fertilizantes', 'Kilogramo'),
(347, 'AG10343', 'brexil Ca', 'Fertilizantes', 'Kilogramo'),
(348, 'AG10344', 'Poli High Plus', 'Fertilizantes', 'Litro'),
(349, 'AG10345', 'Ducor Hydro Plus 15-30-15 +EM super star', 'Fertilizantes', 'Kilogramo'),
(350, 'AG10346', 'Ultrasol 13-40-13 (uma violeta)', 'Fertilizantes', 'Kilogramo'),
(351, 'AG10347', 'Plantoria CA', 'Fertilizantes', 'Litro'),
(352, 'AG10348', 'NUTRI-PHITE P-FOLIAR', 'Fertilizantes', 'Litro'),
(353, 'AG10349', 'NutriPeak', 'Fertilizantes', 'Kilogramo'),
(354, 'AG10350', 'Aminowase 80', 'Fertilizantes', 'Kilogramo'),
(355, 'AG10351', 'Sulfato de Magensio Heptahidratado', 'Fertilizantes', 'Kilogramo'),
(356, 'AG10352', 'Razormin', 'Fertilizantes', 'Litro'),
(357, 'AG10353', 'Delfan Plus', 'Fertilizantes', 'Litro'),
(358, 'AG10355', 'Tradecorp Zn', 'Fertilizantes', 'Kilogramo'),
(359, 'AG10356', 'Ultrasol Inicial Pro P 12-40-15', 'Fertilizantes', 'Kilogramo'),
(360, 'AG10357', 'Ultrasol soluci?n nutritivo', 'Fertilizantes', 'Kilogramo'),
(361, 'AG10358', 'M&T N11', 'Fertilizantes', 'Litro'),
(362, 'AG10359', 'Algamil Plus', 'Fertilizantes', 'Litro'),
(363, 'AG10360', 'Aminova 65', 'Fertilizantes', 'Kilogramo'),
(364, 'AG10361', 'NitroPower Organico', 'Fertilizantes', 'Kilogramo'),
(365, 'AG10362', 'Engorde PPK', 'Fertilizantes', 'Kilogramo'),
(366, 'AG10363', 'PQ 20-0-0', 'Fertilizantes', 'Kilogramo'),
(367, 'AG10364', 'PQ cal Nite', 'Fertilizantes', 'Kilogramo'),
(368, 'AG10366', 'PQ 21-21-21', 'Fertilizantes', 'Kilogramo'),
(369, 'AG10367', 'PQ 12-58-0', 'Fertilizantes', 'Kilogramo'),
(370, 'AG10368', 'Bio Plague', 'Fertilizantes', 'Litro'),
(371, 'AG10369', 'PQ?6-0-49', 'Fertilizantes', 'Kilogramo'),
(372, 'AG10370', 'IUPAC', 'Fertilizantes', 'Litro'),
(373, 'AG10371', 'alCaplant', 'Fertilizantes', 'Kilogramo'),
(374, 'AG10372', 'Consist Max', 'Fertilizantes', 'Litro'),
(375, 'AG10373', 'Atra-Mex', 'Fertilizantes', 'Kilogramo'),
(376, 'AG10374', 'Sulfonitrato', 'Fertilizantes', 'Kilogramo'),
(377, 'AG10375', 'Fosfonitrato', 'Fertilizantes', 'Kilogramo'),
(378, 'AG10376', 'Lucatrazina 90 atrazina', 'Herbicidas', 'Kilogramo'),
(379, 'AG10377', 'GLIZAN', 'Herbicidas', 'Litro'),
(380, 'AG10378', 'DIROXON', 'Herbicidas', 'Litro'),
(381, 'AG10379', 'keylamax BMZ Org?nico 5-0-0', 'Fertilizantes', 'Kilogramo'),
(382, 'AG10380', 'Florastart/Tradecorp', 'Fertilizantes', 'Kilogramo'),
(383, 'AG10381', 'PHC Condor Bacilus', 'Insecticidas', 'Kilogramo'),
(384, 'AG10382', 'Vegex White Fly', 'Insecticidas', 'Litro'),
(385, 'AG10384', 'Bio Cinnamon', 'Fertilizantes', 'Kilogramo'),
(386, 'AG10385', 'Retrix4', 'Fertilizantes', 'Kilogramo'),
(387, 'AG10386', 'Retrix', 'Insecticidas', 'Litro'),
(388, 'AG10387', 'Bio Cinnanom', 'Insecticidas', 'Litro'),
(389, 'AG10388', 'Agry-gent Plus? LC', 'Fungicidas Bactericidas', 'Litro'),
(390, 'AG10389', 'Progranic? NeemAcar CE', 'Insecticidas', 'Litro'),
(391, 'AG10390', 'Agrigrow Ca + Mg', 'Fertilizantes', 'Kilogramo'),
(392, 'AG10391', 'Acido Fosforoso', 'Fertilizantes', 'Kilogramo'),
(393, 'AG10392', 'Acido Fosforoso', 'Fertilizantes', 'Litro'),
(394, 'AG10393', 'Formu 8-24-0', 'Fertilizantes', 'Litro'),
(395, 'AG10394', 'Ultrasol?ine NKS+plus', 'Fertilizantes', 'Kilogramo'),
(396, 'AG10395', 'Sweet de Valagro', 'Fertilizantes', 'Litro'),
(397, 'AG10550', 'UMA TEC 30-0-4', 'Fertilizantes', 'Kilogramo'),
(398, 'AG10551', 'HERBAS ORGANICUM', 'Fertilizantes', 'Litro'),
(399, 'AG10561', 'UMA 12 44 12', 'Fertilizantes', 'Kilogramo'),
(400, 'AG10562', 'M&T 16-0-0', 'Fertilizantes', 'Kilogramo'),
(401, 'AG10563', 'Poly AC 90', 'Fertilizantes', 'Kilogramo'),
(402, 'AG10564', 'Master 20 20 20', 'Fertilizantes', 'Kilogramo'),
(403, 'AG10565', 'Fosfo-k-55', 'Fertilizantes', 'Litro'),
(404, 'AG10566', 'Plantafol 20 20 20  (valagro)', 'Fertilizantes', 'Kilogramo'),
(405, 'AG10567', 'KL Fosfito', 'Fertilizantes', 'Litro'),
(406, 'AG10568', 'Tradecorp AZ', 'Fertilizantes', 'Kilogramo'),
(407, 'AG10569', 'TRADECORP FE', 'Fertilizantes', 'Kilogramo'),
(408, 'AG10570', 'STYMULUS MAXX', 'Fertilizantes', 'Litro'),
(409, 'AG10571', 'DUCORACID ULTRA SUPER STAR 15-30-15', 'Fertilizantes', 'Kilogramo'),
(410, 'AG10572', 'DUCORACID ULTRA 10-52-10+ 1 MgO', 'Fertilizantes', 'Kilogramo'),
(411, 'AG10573', 'brexil Mg', 'Fertilizantes', 'Kilogramo'),
(412, 'AG10574', 'Azomite', 'Fertilizantes', 'Kilogramo'),
(413, 'AG10575', 'Aquatey', 'Fertilizantes', 'Litro'),
(414, 'AG10576', 'Ultrasol Multiproposito 18-18-18', 'Fertilizantes', 'Kilogramo'),
(415, 'AG10577', 'Sugar Mover', 'Fertilizantes', 'Litro'),
(416, 'AG10578', 'Actiroot granulado', 'Fertilizantes', 'Kilogramo'),
(417, 'AG10579', 'Turgente-CA', 'Fertilizantes', 'Litro'),
(418, 'AG10580', 'Smartrak', 'Fertilizantes', 'Litro'),
(419, 'AG10581', 'Antares', 'Fertilizantes', 'Litro'),
(420, 'AG10582', 'QL Agri 35', 'Insecticidas', 'Litro'),
(421, 'AG10583', 'Vegex Repelex', 'Insecticidas', 'Litro'),
(422, 'AG10584', 'Kelik Potasio', 'Fertilizantes', 'Litro'),
(424, 'AG10586', 'Ultrasoline Berries Intermedia', 'Fertilizantes', 'Kilogramo'),
(425, 'AG10587', 'Ultrasoline Berries Establecimiento', 'Fertilizantes', 'Kilogramo'),
(426, 'AG10588', 'Basfoliar Buffer Plus', 'Fertilizantes', 'Litro'),
(427, 'AG10589', 'Mainstay Calcio CGR de cosmocel', 'Fertilizantes', 'Kilogramo'),
(428, 'AG10590', 'Humitron 12L', 'Fertilizantes', 'Litro'),
(429, 'AG10591', 'Proal G', 'Fertilizantes', 'Litro'),
(430, 'AG10592', 'Citan', 'Fertilizantes', 'Litro'),
(431, 'AG10593', 'Smartrak', 'Fertilizantes', 'Kilogramo'),
(432, 'AG10600', 'Nitrato de Calcio HPQ DUCOR', 'Fertilizantes', 'Kilogramo'),
(433, 'AG10601', 'NKS Nitrato de Potasio 12-0-45 DUCOR', 'Fertilizantes', 'Kilogramo'),
(434, 'AG10602', 'MAP Fosfato Monoam?nico 12-61-00 DUCOR', 'Fertilizantes', 'Kilogramo'),
(435, 'AG10603', 'MKP Fosfato Monopot?sico  0-52-34 DUCOR', 'Fertilizantes', 'Kilogramo'),
(436, 'AG10604', 'Sulfato de Potasio SOP 0-0-50 DUCOR', 'Fertilizantes', 'Kilogramo'),
(437, 'AG10605', 'Nitrato de Calcio Yara liva', 'Fertilizantes', 'Kilogramo'),
(438, 'AG10606', 'Sulfato de Magnesio DUCOR', 'Fertilizantes', 'Kilogramo'),
(439, 'AG10607', 'Minoquel MIX EDTA', 'Fertilizantes', 'Kilogramo'),
(440, 'AG10608', 'Minoquel Zn 15% EDTA', 'Fertilizantes', 'Kilogramo'),
(441, 'AG10609', 'Minoquel Fe 13% EDTA', 'Fertilizantes', 'Kilogramo'),
(442, 'AG10610', 'DUCORACID ULTRA SUPER ARRANQUE 13-40-13+', 'Fertilizantes', 'Kilogramo'),
(443, 'AG10611', 'SELECTO BERRIES', 'Fertilizantes', 'Litro'),
(444, 'AG10612', 'Blaukorn', 'Fertilizantes', 'Kilogramo'),
(445, 'AG10613', 'MKP Fosfato Monopot?sico 0-52-34 SQM', 'Fertilizantes', 'Kilogramo'),
(446, 'AG10614', 'Phyto Full', 'Fertilizantes', 'Litro'),
(447, 'AG10615', 'MKP Fosfato Monopot?sico 0-52-34 PACIFEX', 'Fertilizantes', 'Kilogramo'),
(448, 'AG10616', 'Maxifruto', 'Fertilizantes', 'Litro'),
(449, 'AG10617', 'Nitro-Able 46', 'Fertilizantes', 'Kilogramo'),
(450, 'AG10618', 'Urea granular 46-00-00 Greenhow', 'Fertilizantes', 'Kilogramo'),
(451, 'AG10619', 'Solucros Sulfato de potasio GreenHow', 'Fertilizantes', 'Kilogramo'),
(452, 'AG10620', 'Sop Black 52 sulfato de potasio GreenHow', 'Fertilizantes', 'Kilogramo'),
(453, 'AG10621', 'Sulfato de Magnesio NANSA', 'Fertilizantes', 'Kilogramo'),
(454, 'AG10622', 'FON SUPERIOR', 'Fertilizantes', 'Kilogramo'),
(455, 'AG10623', 'Greengran 10 12-8-16+EM (NT21) (FC)', 'Fertilizantes', 'Kilogramo'),
(456, 'AG10624', 'NKS Nitrato de potasio Agrigrow', 'Fertilizantes', 'Kilogramo'),
(457, 'AG10625', 'Ultrasol MAP 12-61-0 SQM', 'Fertilizantes', 'Kilogramo'),
(458, 'AG10626', 'Ducor acid ultra 7-12-40', 'Fertilizantes', 'Kilogramo'),
(459, 'AG10627', 'Sulfato de amonioSTD 21-00-00+23S ISAOSA', 'Fertilizantes', 'Kilogramo'),
(460, 'AG10628', 'OBA Floracion y Fructiecacion', 'Fertilizantes', 'Litro'),
(461, 'AG10629', 'Nitrato de magnesio SQM', 'Fertilizantes', 'Kilogramo'),
(462, 'AG10630', 'Ducor fluid Acid 08-24-00', 'Fertilizantes', 'Litro'),
(463, 'AG10631', 'Fosfato Monoamonico MAP 12-61-0 Pacifex', 'Fertilizantes', 'Kilogramo'),
(464, 'AG10632', 'Hydrospeed Starter', 'Fertilizantes', 'Kilogramo'),
(465, 'AG10633', 'Classic 12-8-16 (+3) Nova tec', 'Fertilizantes', 'Kilogramo'),
(466, 'AG10634', 'Aminoacidos (formulabagro)', 'Fertilizantes', 'Kilogramo'),
(467, 'AG10635', 'Multi-cal nitrato de calcio', 'Fertilizantes', 'Kilogramo'),
(468, 'AG10636', 'SoluPotasse (sulfato de potasio)', 'Fertilizantes', 'Kilogramo'),
(469, 'AG10637', 'Nitrato de magnesio 12-0-0-16 DUCOR', 'Fertilizantes', 'Kilogramo'),
(470, 'AG10638', 'Super Balance 18-18-18+EM (DUCOR)', 'Fertilizantes', 'Kilogramo'),
(471, 'AG10639', 'Fon super K', 'Fertilizantes', 'Kilogramo'),
(472, 'AG10640', 'Sulfato de amonio (NH4)2SO4 pe?oles', 'Fertilizantes', 'Kilogramo'),
(473, 'AG20035', 'Voga (summit)', 'Coadyuvantes', 'Litro'),
(474, 'AG21001', 'Acramite 50', 'Acaricidas', 'Kilogramo'),
(475, 'AG21002', 'Actara 25wg', 'Insecticidas', 'Kilogramo'),
(476, 'AG21003', 'AgriCinna', 'Insecticidas', 'Litro'),
(477, 'AG21004', 'Agroneem', 'Insecticidas', 'Litro'),
(478, 'AG21005', 'Agro-vectin 3.7 forte', 'Insecticidas', 'Litro'),
(479, 'AG21006', 'Alibio knock out', 'Insecticidas', 'Litro'),
(480, 'AG21007', 'Allectus', 'Insecticidas', 'Kilogramo'),
(481, 'AG21008', 'Allectus 300 SC', 'Insecticidas', 'Litro'),
(482, 'AG21009', 'Ant out', 'Insecticidas', 'Litro'),
(483, 'AG21010', 'Aquacidal allicin', 'Insecticidas', 'Litro'),
(484, 'AG21011', 'Aquasina', 'Insecticidas', 'Litro'),
(485, 'AG21012', 'Aranova', 'Insecticidas', 'Litro'),
(486, 'AG21013', 'Ardore', 'Insecticidas', 'Litro'),
(487, 'AG21014', 'Arrivo 200 CE', 'Insecticidas', 'Litro'),
(488, 'AG21015', 'Atento', 'Insecticidas', 'Kilogramo'),
(489, 'AG21016', 'Aza direct 1.2 CE', 'Insecticidas', 'Litro'),
(490, 'AG21017', 'Beleaf', 'Insecticidas', 'Kilogramo'),
(491, 'AG21018', 'Belt', 'Insecticidas', 'Litro'),
(492, 'AG21019', 'Benevia', 'Insecticidas', 'Kilogramo'),
(493, 'AG21020', 'Bifentrina Bifestar', 'Insecticidas', 'Litro'),
(494, 'AG21021', 'Bio die', 'Insecticidas', 'Litro'),
(495, 'AG21022', 'Bio die', 'Insecticidas', 'Litro'),
(496, 'AG21023', 'Biocampo killwak', 'Insecticidas', 'Litro'),
(497, 'AG21024', 'Biomec', 'Acaricidas', 'Litro'),
(498, 'AG21025', 'Bleem 30', 'Insecticidas', 'Litro'),
(499, 'AG21026', 'Bleem 30', 'Insecticidas', 'Litro'),
(500, 'AG21027', 'Brigadier 0.3% g', 'Insecticidas', 'Kilogramo'),
(501, 'AG21028', 'Capsialil', 'Insecticidas', 'Litro'),
(502, 'AG21029', 'Cinntetra', 'Insecticidas', 'Litro'),
(503, 'AG21030', 'Citrolina Blanca', 'Fertilizantes', 'Litro'),
(504, 'AG21031', 'Clorpirifos-controla 5%', 'Insecticidas', 'Kilogramo'),
(505, 'AG21032', 'Confidor', 'Insecticidas', 'Litro'),
(506, 'AG21033', 'Contacto malation 4%', 'Insecticidas', 'Kilogramo'),
(507, 'AG21034', 'Coragen', 'Insecticidas', 'Litro'),
(508, 'AG21035', 'Debug', 'Insecticidas', 'Litro'),
(509, 'AG21036', 'Diata-sin', 'Insecticidas', 'Kilogramo'),
(510, 'AG21037', 'Diazinon 25 CE', 'Insecticidas', 'Litro'),
(511, 'AG21038', 'Dimetoato 400 ce', 'Insecticidas', 'Litro'),
(512, 'AG21039', 'Dipel DF', 'Insecticidas', 'Kilogramo'),
(513, 'AG21040', 'Ebioluzion plus V0', 'Insecticidas', 'Litro'),
(514, 'AG21041', 'Ecotec', 'Insecticidas', 'Litro'),
(515, 'AG21042', 'Elevat', 'Fungicidas Bactericidas', 'Kilogramo'),
(516, 'AG21043', 'Entrust SC', 'Insecticidas', 'Litro'),
(517, 'AG21044', 'Epa 90', 'Acaricidas', 'Litro'),
(518, 'AG21045', 'Epa 90', 'Acaricidas', 'Litro'),
(519, 'AG21046', 'Equation Pro', 'Fungicidas Bactericidas', 'Kilogramo'),
(520, 'AG21047', 'Exalt', 'Insecticidas', 'Litro'),
(521, 'AG21048', 'Fly buster', 'Insecticidas', 'Kilogramo'),
(522, 'AG21049', 'Flynot', 'Insecticidas', 'Litro'),
(523, 'AG21050', 'Fos soap', 'Insecticidas', 'Litro'),
(524, 'AG21051', 'Fungimix az', 'Insecticidas', 'Kilogramo'),
(525, 'AG21052', 'Gamma', 'Insecticidas', 'Litro'),
(526, 'AG21053', 'Golden pest spray oil', 'Insecticidas', 'Litro'),
(527, 'AG21054', 'Green soap', 'Insecticidas', 'Litro'),
(528, 'AG21055', 'Herald', 'Insecticidas', 'Litro'),
(529, 'AG21056', 'Impide', 'Insecticidas', 'Litro'),
(530, 'AG21057', 'Insecta Plus', 'Insecticidas', 'Litro'),
(531, 'AG21058', 'Intrepid GF', 'Insecticidas', 'Litro'),
(532, 'AG21059', 'Javelin WG', 'Insecticidas', 'Kilogramo'),
(533, 'AG21060', 'Killwalc', 'Insecticidas', 'Litro'),
(534, 'AG21061', 'Knack', 'Insecticidas', 'Litro'),
(535, 'AG21062', 'Lannate', 'Insecticidas', 'Kilogramo'),
(536, 'AG21063', 'Lila-Sin', 'Insecticidas', 'Kilogramo'),
(537, 'AG21064', 'Lorsban 75 WG', 'Insecticidas', 'Kilogramo'),
(538, 'AG21065', 'Lucaban 480 CE', 'Insecticidas', 'Litro'),
(539, 'AG21066', 'Lucanal-900-E', 'Insecticidas', 'Litro'),
(540, 'AG21067', 'Lucanal-900-e', 'Insecticidas', 'Litro'),
(541, 'AG21068', 'Lucathion 1000-e', 'Insecticidas', 'Litro'),
(542, 'AG21069', 'Lucathion 1000-e', 'Insecticidas', 'Litro'),
(543, 'AG21070', 'Magister', 'Insecticidas', 'Litro'),
(544, 'AG21071', 'Massada max', 'Insecticidas', 'Litro'),
(545, 'AG21072', 'Massada max', 'Insecticidas', 'Litro'),
(546, 'AG21073', 'Meta-Sin', 'Insecticidas', 'Litro'),
(547, 'AG21074', 'Mixxert', 'Insecticidas', 'Litro'),
(548, 'AG21075', 'Miyapest', 'Insecticidas', 'Litro'),
(549, 'AG21076', 'Movento 150 OD', 'Insecticidas', 'Litro'),
(550, 'AG21077', 'Mustang Max EW', 'Insecticidas', 'Litro'),
(551, 'AG21078', 'Nealta', 'Insecticidas', 'Litro'),
(552, 'AG21079', 'Neemix 4.5', 'Insecticidas', 'Litro'),
(553, 'AG21080', 'nemesis plus', 'Insecticidas', 'Litro'),
(554, 'AG21081', 'N?mesis plus 3%', 'Insecticidas', 'Litro'),
(555, 'AG21082', 'Oberon Speed', 'Acaricidas', 'Litro'),
(556, 'AG21083', 'Omega Proganic', 'Insecticidas', 'Litro'),
(557, 'AG21084', 'Phc el compa', 'Insecticidas', 'Litro'),
(558, 'AG21085', 'Phyto plus', 'Fertilizantes', 'Litro'),
(559, 'AG21086', 'Plant food protein nitrogen 13.5-0-0', 'Fertilizantes', 'Kilogramo'),
(560, 'AG21087', 'Proclaim 5 2S', 'Insecticidas', 'Kilogramo'),
(561, 'AG21088', 'Proud 3', 'Insecticidas', 'Litro'),
(562, 'AG21089', 'Pyganic', 'Insecticidas', 'Litro'),
(563, 'AG21090', 'Pyrethrum 5% EC', 'Insecticidas', 'Litro'),
(564, 'AG21091', 'Q 200', 'Insecticidas', 'Litro'),
(565, 'AG21092', 'Regent 4 SC', 'Insecticidas', 'Litro'),
(566, 'AG21093', 'Rescate 20 PS', 'Insecticidas', 'Kilogramo'),
(567, 'AG21094', 'Rimon 100 FC', 'Insecticidas', 'Litro'),
(568, 'AG21095', 'Ringo', 'Insecticidas', 'Litro'),
(569, 'AG21096', 'Ripper', 'Insecticidas', 'Kilogramo'),
(570, 'AG21097', 'Santem', 'Insecticidas', 'Litro'),
(571, 'AG21098', 'Savey', 'Insecticidas', 'Litro'),
(572, 'AG21099', 'Sevin 80% PH', 'Insecticidas', 'Kilogramo'),
(573, 'AG21100', 'Spectron xt', 'Insecticidas', 'Litro'),
(574, 'AG21101', 'Spider max', 'Insecticidas', 'Litro'),
(575, 'AG21102', 'Talstar', 'Insecticidas', 'Litro'),
(576, 'AG21103', 'Tappso', 'Insecticidas', 'Kilogramo'),
(577, 'AG21104', 'Tec Bom', 'Insecticidas', 'Litro'),
(578, 'AG21105', 'Tec fort', 'Insecticidas', 'Litro'),
(579, 'AG21106', 'Tetrasan', 'Acaricidas', 'Litro'),
(580, 'AG21107', 'Thiaba', 'Insecticidas', 'Litro'),
(581, 'AG21108', 'Thimet 15g', 'Insecticidas', 'Kilogramo'),
(582, 'AG21109', 'Thor', 'Acaricidas', 'Litro'),
(583, 'AG21110', 'Thor 3.6 EW', 'Acaricidas', 'Litro'),
(584, 'AG21111', 'Trilogy', 'Insecticidas', 'Litro'),
(585, 'AG21112', 'Trompa', 'Insecticidas', 'Kilogramo'),
(586, 'AG21113', 'Unikum', 'Insecticidas', 'Kilogramo'),
(587, 'AG21114', 'Vegex Crisflor', 'Insecticidas', 'Litro'),
(588, 'AG21115', 'Vegex Crisflor', 'Insecticidas', 'Litro'),
(589, 'AG21116', 'Vegex kuneka', 'Insecticidas', 'Litro'),
(590, 'AG21117', 'Vegex kuneka', 'Insecticidas', 'Litro'),
(591, 'AG21118', 'Vegex White Fly', 'Insecticidas', 'Litro'),
(592, 'AG21119', 'Venerate XC', 'Insecticidas', 'Litro'),
(593, 'AG21120', 'Verti-Sin', 'Insecticidas', 'Litro'),
(594, 'AG21121', 'Xentari DF', 'Insecticidas', 'Kilogramo'),
(595, 'AG21122', 'PHC beatron', 'Insecticidas', 'Kilogramo'),
(596, 'AG21123', 'Meta A', 'Insecticidas', 'Litro'),
(597, 'AG21124', 'Mix-Protectivee N', 'Insecticidas', 'Litro'),
(598, 'AG21125', 'Mix-Protectivee M', 'Insecticidas', 'Litro'),
(599, 'AG21126', 'Tri-sin', 'Insecticidas', 'Kilogramo'),
(600, 'AG21127', 'Vitaneem', 'Insecticidas', 'Litro'),
(601, 'AG21128', 'Tenso D Premium', 'Insecticidas', 'Litro'),
(602, 'AG21129', 'Prev-am', 'Insecticidas', 'Litro'),
(603, 'AG21130', 'PHC peatron', 'Insecticidas', 'Kilogramo'),
(604, 'AG21131', 'Benevia', 'Insecticidas', 'Litro'),
(605, 'AG21132', 'Riganil 480', 'Insecticidas', 'Litro'),
(606, 'AG21133', 'Meta-sin', 'Insecticidas', 'Kilogramo'),
(607, 'AG21134', 'Velsidol 25 CE', 'Insecticidas', 'Litro'),
(608, 'AG21135', 'Manager 350 SC', 'Insecticidas', 'Litro'),
(609, 'AG21136', 'Bamako 350 SC', 'Insecticidas', 'Litro'),
(610, 'AG21137', 'Pae-sin', 'Insecticidas', 'Kilogramo'),
(611, 'AG21138', 'Scarlet 180  EC', 'Insecticidas', 'Litro'),
(612, 'AG21139', 'Progranic CinnAcar', 'Insecticidas', 'Litro'),
(613, 'AG21140', 'Dulko 480 SC', 'Insecticidas', 'Litro'),
(614, 'AG21141', 'Sodi Enable', 'Insecticidas', 'Kilogramo'),
(615, 'AG21142', 'Apta', 'Insecticidas', 'Litro'),
(616, 'AG21143', 'Bio Capsi Xtra', 'Insecticidas', 'Litro'),
(617, 'AG21144', 'Derribe Total', 'Insecticidas', 'Litro'),
(618, 'AG21145', 'Abamec 1.8', 'Insecticidas', 'Litro'),
(619, 'AG21146', 'Avaunt EC', 'Insecticidas', 'Litro'),
(620, 'AG21147', 'Pestil Out', 'Insecticidas', 'Litro'),
(621, 'AG21148', 'Alentador de Arystas', 'Insecticidas', 'Litro'),
(622, 'AG21149', 'BIOEFECT', 'Insecticidas', 'Litro'),
(623, 'AG21150', 'x-trac3', 'Insecticidas', 'Litro'),
(624, 'AG21151', 'Termidor 25 CE', 'Insecticidas', 'Litro'),
(625, 'AG21152', 'MALATION 1000 TRIDENTE', 'Insecticidas', 'Litro'),
(626, 'AG21153', 'AJICK DE BIOKRONE', 'Insecticidas', 'Litro'),
(627, 'AG21154', 'Grandevo', 'Insecticidas', 'Kilogramo'),
(628, 'AG21155', 'Crisatrin', 'Insecticidas', 'Litro'),
(629, 'AG21156', 'Avian', 'Repelente', 'Litro'),
(630, 'AG21157', 'Crisantrin', 'Insecticidas', 'Kilogramo'),
(631, 'AG21158', 'Clavis', 'Insecticidas', 'Litro'),
(632, 'AG21159', 'Sivanto prime', 'Insecticidas', 'Litro'),
(633, 'AG21160', 'CYNOFF CE', 'Insecticidas', 'Litro'),
(634, 'AG21161', 'PROVIVI', 'Insecticidas', 'Kilogramo'),
(635, 'AG21162', 'Sunfire 24SC', 'Insecticidas', 'Litro'),
(636, 'AG21163', 'Sunfire 24SC', 'Insecticidas', 'Litro'),
(637, 'AG21164', 'Pleo 50 EC', 'Insecticidas', 'Litro'),
(638, 'AG21165', 'Stinguo 70 CE', 'Insecticidas', 'Litro'),
(639, 'AG21166', 'Picus Knock Down', 'Insecticidas', 'Litro'),
(640, 'AG21167', 'Pirecris', 'Insecticidas', 'Litro'),
(641, 'AG21168', 'Chimal', 'Insecticidas', 'Kilogramo'),
(642, 'AG21169', 'Chimal', 'Insecticidas', 'Kilogramo'),
(643, 'AG21170', 'Z-kinol', 'Insecticidas', 'Litro'),
(644, 'AG21171', 'Flysoap', 'Insecticidas', 'Litro'),
(645, 'AG21172', 'Tayson 2E', 'Insecticidas', 'Litro'),
(646, 'AG21173', 'Malathion 4% anajalsa', 'Insecticidas', 'Kilogramo'),
(647, 'AG21174', 'Confirm 2F', 'Insecticidas', 'Litro'),
(648, 'AG21175', 'Selyus', 'Insecticidas', 'Litro'),
(649, 'AG21176', 'Toretto', 'Insecticidas', 'Litro'),
(650, 'AG21177', 'Saf-T-Side', 'Insecticidas', 'Litro'),
(651, 'AG21178', 'Progranic Alfa', 'Insecticidas', 'Litro'),
(652, 'AG22001', 'Akabrown', 'Acaricidas', 'Litro'),
(653, 'AG22002', 'Avolant', 'Acaricidas', 'Litro'),
(654, 'AG22003', 'Danisaraba', 'Acaricidas', 'Litro'),
(655, 'AG22004', 'Kanemite', 'Acaricidas', 'Litro'),
(656, 'AG22005', 'Nomite', 'Acaricidas', 'Litro'),
(657, 'AG22006', 'Savey 50 GD', 'Acaricidas', 'Kilogramo'),
(658, 'AG22007', 'Trilongy', 'Acaricidas', 'Litro'),
(659, 'AG22008', 'Onager ICE', 'Acaricidas', 'Litro'),
(660, 'AG22009', 'Acaritouch', 'Acaricidas', 'Litro'),
(661, 'AG22010', 'Cinnerate', 'Acaricidas', 'Litro'),
(662, 'AG22011', 'Vigilant 4sc', 'Acaricidas', 'Litro'),
(663, 'AG22012', 'Akarymax', 'Acaricidas', 'Litro'),
(664, 'AG22013', 'Benemite', 'Acaricidas', 'Litro'),
(665, 'AG22014', 'Flysoap', 'Acaricidas', 'Litro'),
(666, 'AG23001', 'Acquabio ac-4000-1++np', 'Fungicidas Bactericidas', 'Litro'),
(667, 'AG23002', 'Acquabio ac-4000-2++np', 'Fungicidas Bactericidas', 'Litro'),
(668, 'AG23003', 'Aliette WDG', 'Fungicidas Bactericidas', 'Kilogramo'),
(669, 'AG23004', 'Amistar', 'Fungicidas Bactericidas', 'Kilogramo'),
(670, 'AG23005', 'Aquacidal m', 'Fungicidas Bactericidas', 'Litro'),
(671, 'AG23006', 'Auxigro', 'Fertilizantes', 'Kilogramo'),
(672, 'AG23007', 'Bemistop', 'Fungicidas Bactericidas', 'Litro'),
(673, 'AG23008', 'Best Ultra', 'Fungicidas Bactericidas', 'Litro'),
(674, 'AG23009', 'Busan 30wb', 'Fungicidas Bactericidas', 'Litro'),
(675, 'AG23010', 'Cabrio C', 'Fungicidas Bactericidas', 'Kilogramo'),
(676, 'AG23011', 'Captan Ultra 50 WP', 'Fungicidas Bactericidas', 'Kilogramo'),
(677, 'AG23012', 'Cercobin-m', 'Fungicidas Bactericidas', 'Kilogramo'),
(678, 'AG23013', 'Clean Crop', 'Fungicidas Bactericidas', 'Litro'),
(679, 'AG23014', 'Cueva', 'Fungicidas Bactericidas', 'Litro'),
(680, 'AG23015', 'Cupratec', 'Fungicidas Bactericidas', 'Litro'),
(681, 'AG23016', 'Domark', 'Fungicidas Bactericidas', 'Litro'),
(682, 'AG23017', 'Double Nickel 55 WG', 'Fungicidas Bactericidas', 'Kilogramo'),
(683, 'AG23018', 'Ecoswing', 'Fungicidas Bactericidas', 'Litro'),
(684, 'AG23019', 'Enable', 'Fungicidas Bactericidas', 'Litro'),
(685, 'AG23020', 'Exodusmax', 'Fungicidas Bactericidas', 'Litro'),
(686, 'AG23021', 'Flint', 'Fungicidas Bactericidas', 'Kilogramo'),
(687, 'AG23022', 'Fontelis', 'Fungicidas Bactericidas', 'Litro'),
(688, 'AG23023', 'Fubagro', 'Fungicidas Bactericidas', 'Litro'),
(689, 'AG23024', 'Fullkover', 'Fungicidas Bactericidas', 'Litro'),
(690, 'AG23025', 'Headline', 'Fungicidas Bactericidas', 'Litro'),
(691, 'AG23026', 'Kali Green', 'Fungicidas Bactericidas', 'Kilogramo'),
(692, 'AG23027', 'Katsu 5% EW', 'Fungicidas Bactericidas', 'Litro'),
(693, 'AG23028', 'Kendal te', 'Fertilizantes', 'Litro'),
(694, 'AG23029', 'Kenja', 'Fungicidas Bactericidas', 'Litro'),
(695, 'AG23030', 'Kocide 2000', 'Fungicidas Bactericidas', 'Kilogramo'),
(696, 'AG23031', 'Kumulus DF', 'Fungicidas Bactericidas', 'Kilogramo'),
(697, 'AG23032', 'Kumulus DF', 'Fungicidas Bactericidas', 'Kilogramo'),
(698, 'AG23033', 'Lime Sulfur', 'Fungicidas Bactericidas', 'Litro'),
(699, 'AG23034', 'Lime Sulfur', 'Fungicidas Bactericidas', 'Litro'),
(700, 'AG23035', 'Mastercop', 'Fungicidas Bactericidas', 'Litro'),
(701, 'AG23036', 'Maxtrobyn', 'Fungicidas Bactericidas', 'Litro'),
(702, 'AG23037', 'Merivon', 'Fungicidas Bactericidas', 'Litro'),
(703, 'AG23039', 'Mertect 340f', 'Fungicidas Bactericidas', 'Litro'),
(704, 'AG23040', 'Naria top', 'Fungicidas Bactericidas', 'Kilogramo'),
(705, 'AG23041', 'Naturdai bios', 'Fungicidas Bactericidas', 'Litro'),
(706, 'AG23042', 'Naturdai Min', 'Fungicidas Bactericidas', 'Litro'),
(707, 'AG23043', 'Naturdai Min', 'Fungicidas Bactericidas', 'Litro'),
(708, 'AG23044', 'Nordox 75 WG', 'Fungicidas Bactericidas', 'Kilogramo'),
(709, 'AG23045', 'Org. Fung', 'Fungicidas Bactericidas', 'Litro'),
(710, 'AG23046', 'Oxicob-85', 'Fungicidas Bactericidas', 'Kilogramo'),
(711, 'AG23047', 'Oxidate 2.0', 'Fungicidas Bactericidas', 'Litro'),
(712, 'AG23048', 'PHC bicarbonato', 'Fungicidas Bactericidas', 'Kilogramo'),
(713, 'AG23049', 'PHC Milstop Plus', 'Fungicidas Bactericidas', 'Kilogramo'),
(714, 'AG23050', 'PHC T-22', 'Fungicidas Bactericidas', 'Kilogramo'),
(715, 'AG23051', 'Procure 50 PH', 'Fungicidas Bactericidas', 'Kilogramo'),
(716, 'AG23052', 'Quick Sol', 'Fertilizantes', 'Litro'),
(717, 'AG23053', 'Quilt', 'Fungicidas Bactericidas', 'Litro'),
(718, 'AG23054', 'Quintec', 'Fungicidas Bactericidas', 'Litro'),
(719, 'AG23055', 'Rally 40 W', 'Fungicidas Bactericidas', 'Kilogramo'),
(720, 'AG23056', 'Regalia Maxx', 'Fungicidas Bactericidas', 'Litro'),
(721, 'AG23057', 'Ridomil gold', 'Fungicidas Bactericidas', 'Litro'),
(722, 'AG23058', 'Rovral', 'Fungicidas Bactericidas', 'Kilogramo'),
(723, 'AG23059', 'Roya Out', 'Fungicidas Bactericidas', 'Litro'),
(724, 'AG23060', 'Sanazole', 'Fungicidas Bactericidas', 'Litro'),
(725, 'AG23061', 'Scala 60 SC', 'Fungicidas Bactericidas', 'Litro'),
(726, 'AG23062', 'Sempra 75 GD', 'Fungicidas Bactericidas', 'Litro'),
(727, 'AG23063', 'Serenade ASO', 'Fungicidas Bactericidas', 'Litro'),
(728, 'AG23064', 'Serenade Opti', 'Fungicidas Bactericidas', 'Kilogramo'),
(729, 'AG23065', 'Serifel 10WP', 'Fungicidas Bactericidas', 'Kilogramo'),
(730, 'AG23066', 'Sonata', 'Fungicidas Bactericidas', 'Litro'),
(731, 'AG23067', 'Star tall', 'Fungicidas Bactericidas', 'Litro'),
(732, 'AG23068', 'Switch 62.5 WG', 'Fungicidas Bactericidas', 'Kilogramo'),
(733, 'AG23069', 'Tango', 'Fertilizantes', 'Kilogramo'),
(734, 'AG23070', 'Tecto 60', 'Fungicidas Bactericidas', 'Kilogramo'),
(735, 'AG23071', 'Terraguard', 'Fungicidas Bactericidas', 'Kilogramo'),
(736, 'AG23072', 'Terraguard 480 SC', 'Fungicidas Bactericidas', 'Litro'),
(737, 'AG23073', 'Tilt 250 ce', 'Fungicidas Bactericidas', 'Litro'),
(738, 'AG23074', 'Timorex Gold', 'Fungicidas Bactericidas', 'Litro'),
(739, 'AG23075', 'Tricho-Sin', 'Fungicidas Bactericidas', 'Kilogramo'),
(740, 'AG23076', 'Umbral', 'Fungicidas Bactericidas', 'Litro'),
(741, 'AG23077', 'Uniform', 'Fungicidas Bactericidas', 'Litro'),
(742, 'AG23078', 'Vigold', 'Fungicidas Bactericidas', 'Litro'),
(743, 'AG23079', 'Zorvec Enicade', 'Fungicidas Bactericidas', 'Litro'),
(744, 'AG23080', 'Agrygent LC', 'Fungicidas Bactericidas', 'Litro'),
(745, 'AG23081', 'Cupravit Hidro', 'Fungicidas Bactericidas', 'Kilogramo'),
(746, 'AG23082', 'Cupravit oxi', 'Fungicidas Bactericidas', 'Kilogramo'),
(747, 'AG23083', 'Alleato', 'Fungicidas Bactericidas', 'Kilogramo'),
(748, 'AG23084', 'Trichoderma', 'Fungicidas Bactericidas', 'Kilogramo'),
(749, 'AG23085', 'Procure 480 SC', 'Fungicidas Bactericidas', 'Litro'),
(750, 'AG23086', 'Bio Gober Plus', 'Fungicidas Bactericidas', 'Litro'),
(751, 'AG23087', 'Mertec(tecto)', 'Fungicidas Bactericidas', 'Litro'),
(752, 'AG23088', 'Cudam De Idai Nature', 'Fungicidas Bactericidas', 'Litro'),
(753, 'AG23089', 'OXI KILL 200', 'Fungicidas Bactericidas', 'Litro'),
(754, 'AG23090', 'Quilt', 'Fungicidas Bactericidas', 'Litro'),
(755, 'AG23091', 'Vacciplant', 'Fungicidas Bactericidas', 'Litro'),
(756, 'AG23092', 'Agry-Gent Plus 800 PH', 'Fungicidas Bactericidas', 'Kilogramo'),
(757, 'AG23093', 'Property', 'Fungicidas Bactericidas', 'Litro'),
(758, 'AG23094', 'Double Nickel LC', 'Fungicidas Bactericidas', 'Litro'),
(759, 'AG23095', 'Progranic Mega', 'Fungicidas Bactericidas', 'Litro'),
(760, 'AG23096', 'Fungifree', 'Fungicidas Bactericidas', 'Kilogramo'),
(761, 'AG23097', 'Luna Sensation SC500', 'Fungicidas Bactericidas', 'Litro'),
(762, 'AG23098', 'TACHIGAREN 30 SL DE SUMMIT AGRO', 'Fungicidas Bactericidas', 'Litro'),
(763, 'AG23099', 'Sanazole', 'Fungicidas Bactericidas', 'Litro'),
(764, 'AG23100', 'Captan 50 plus', 'Fungicidas Bactericidas', 'Kilogramo'),
(765, 'AG23101', 'Rally 40 W', 'Fungicidas Bactericidas', 'Kilogramo'),
(766, 'AG23102', 'Sportak 45 CE', 'Fungicidas Bactericidas', 'Litro'),
(767, 'AG23103', 'Miravis Prime', 'Fungicidas Bactericidas', 'Litro'),
(768, 'AG23104', 'Fungilap', 'Fungicidas Bactericidas', 'Kilogramo'),
(769, 'AG23105', 'Esforco Xtra', 'Fungicidas Bactericidas', 'Kilogramo'),
(770, 'AG231109', 'Thiram Granuflo 80%', 'Fungicidas Bactericidas', 'Kilogramo'),
(771, 'AG24001', 'Affinity 240', 'Herbicidas', 'Litro'),
(772, 'AG24002', 'Apax', 'Herbicidas', 'Litro'),
(773, 'AG24003', 'Atraplex 90', 'Herbicidas', 'Kilogramo'),
(774, 'AG24004', 'Bio-calor', 'Herbicidas', 'Litro'),
(775, 'AG24005', 'Coloso Total 360', 'Herbicidas', 'Litro'),
(776, 'AG24006', 'Colosso ultra', 'Herbicidas', 'Litro'),
(777, 'AG24007', 'Gramoxone', 'Herbicidas', 'Litro'),
(778, 'AG24008', 'Integrity', 'Herbicidas', 'Litro'),
(779, 'AG24009', 'Laudis', 'Herbicidas', 'Litro'),
(780, 'AG24010', 'Lucaquat 25% y sa', 'Herbicidas', 'Litro'),
(781, 'AG24011', 'Mercenario', 'Desinfecci?n de suelos', 'Litro'),
(782, 'AG24012', 'Paraquat', 'Herbicidas', 'Litro'),
(783, 'AG24013', 'Semilla de maiz syn9g1w', 'Otros', 'Kilogramo'),
(784, 'AG24014', 'Sempra', 'Herbicidas', 'Kilogramo'),
(785, 'AG24015', 'Silwet', 'Herbicidas', 'Litro'),
(786, 'AG24016', 'Stratus', 'Herbicidas', 'Litro'),
(787, 'AG24017', 'Sumimax', 'Herbicidas', 'Litro'),
(788, 'AG24018', 'Suppres', 'Herbicidas', 'Litro'),
(789, 'AG24019', 'Uniquat 25%', 'Herbicidas', 'Litro'),
(790, 'AG24020', 'Velquat Impetor', 'Herbicidas', 'Litro'),
(791, 'AG24021', 'Faena fuerte', 'Herbicidas', 'Litro'),
(792, 'AG24022', 'Uniquat 25%', 'Herbicidas', 'Litro'),
(793, 'AG24023', 'Paraquat, lucaquat (herbicida UNIFICADO)', 'Herbicidas', 'Litro'),
(794, 'AG24024', 'Atrazin 90 WG', 'Herbicidas', 'Kilogramo'),
(795, 'AG24025', 'SEC NATURAL - Agroplanet de M?xico', 'Herbicidas', 'Litro'),
(796, 'AG24026', 'Adera X - No beltech M?xico', 'Herbicidas', 'Litro'),
(797, 'AG24027', 'Thidiazuron TDZ citocinina regulador', 'Fertilizantes', 'Kilogramo'),
(798, 'AG24028', 'Tordon 472', 'Herbicidas', 'Litro'),
(799, 'AG24029', 'Faena Clasico', 'Herbicidas', 'Litro');
INSERT INTO `productos` (`id_producto`, `id_sap`, `nombre`, `descripcion`, `unidad_medida`) VALUES
(800, 'AG24030', 'GRAMOCIL', 'Herbicidas', 'Litro'),
(801, 'AG24031', 'GOAL 2XL', 'Herbicidas', 'Litro'),
(802, 'AG24032', 'Galigan 240 CE', 'Herbicidas', 'Litro'),
(803, 'AG24033', 'Anaquat (Paraquat)', 'Herbicidas', 'Litro'),
(804, 'AG24034', 'Finale Ultra (BASF)', 'Herbicidas', 'Litro'),
(805, 'AG24035', 'Jornal de lucava', 'Herbicidas', 'Litro'),
(806, 'AG25001', 'Ajo Molido', 'Repelente', 'Litro'),
(807, 'AG25002', 'Allium', 'Repelente', 'Litro'),
(808, 'AG25003', 'Allium liquido', 'Repelente', 'Litro'),
(809, 'AG25004', 'Biocrack', 'Repelente', 'Litro'),
(810, 'AG25005', 'Bird off', 'Repelente', 'Litro'),
(811, 'AG25006', 'Vegex Repelex', 'Repelente', 'Litro'),
(812, 'AG25007', 'Vegex Repelex', 'Repelente', 'Litro'),
(813, 'AG25008', 'Vegex Repelex', 'Repelente', 'Litro'),
(814, 'AG25009', 'Aldor', 'Repelente', 'Litro'),
(815, 'AG30001', 'Adyugreen', 'Coadyuvantes', 'Litro'),
(816, 'AG30002', 'Aeroi', 'Coadyuvantes', 'Litro'),
(817, 'AG30003', 'Agrex -f', 'Coadyuvantes', 'Litro'),
(818, 'AG30004', 'Algaenzims', 'Coadyuvantes', 'Litro'),
(819, 'AG30005', 'Candor', 'Coadyuvantes', 'Litro'),
(820, 'AG30006', 'Carrier', 'Coadyuvantes', 'Litro'),
(821, 'AG30007', 'Ecofilm', 'Coadyuvantes', 'Litro'),
(822, 'AG30008', 'Humitron', 'Coadyuvantes', 'Kilogramo'),
(823, 'AG30009', 'Microthiol', 'Coadyuvantes', 'Kilogramo'),
(824, 'AG30010', 'Phase', 'Acidificante', 'Litro'),
(825, 'AG30011', 'Phyton uso agricola', 'Coadyuvantes', 'Litro'),
(826, 'AG30012', 'Silwet maxx', 'Coadyuvantes', 'Litro'),
(827, 'AG30013', 'Vegys Oil', 'Coadyuvantes', 'Litro'),
(828, 'AG30015', 'Xtender', 'Coadyuvantes', 'Litro'),
(829, 'AG30016', 'Soap K fix', 'Insecticidas', 'Litro'),
(830, 'AG30017', 'Agrinutriente Clear coadyuvante', 'Reactivos', 'Litro'),
(831, 'AG30018', 'Toroclean 5AG', 'Insecticidas', 'Litro'),
(832, 'AG30019', 'Surfocel SH100', 'Coadyuvantes', 'Litro'),
(833, 'AG30020', 'Foaminator dry', 'Coadyuvantes', 'Litro'),
(834, 'AG30021', 'TERWET', 'Coadyuvantes', 'Litro'),
(835, 'AG30022', 'Green Fog Carrier', 'Coadyuvantes', 'Litro'),
(836, 'AG30023', 'Parox', 'Coadyuvantes', 'Litro'),
(837, 'AG30024', 'FT-COVERAGE', 'Coadyuvantes', 'Litro'),
(838, 'AG40001', 'Spical /25.000/500 ML', 'Beneficos', 'Unidad'),
(839, 'AG40002', 'Spidex /10.000/500 ML', 'Beneficos', 'Unidad'),
(840, 'AG40003', 'Swirski ulti-mite/250/500 Sschets', 'Beneficos', 'Unidad'),
(841, 'AG40004', 'Swirski-mite /50.000/1 LTR', 'Beneficos', 'Unidad'),
(842, 'AG40005', 'Crysopa/10000/', 'Beneficos', 'Unidad'),
(843, 'AG50001', 'Buffex', 'Acidificante', 'Kilogramo'),
(844, 'AG50002', 'Yeso agricola', 'Enmiendas de Suelo', 'Kilogramo'),
(845, 'AG60001', 'Actinovate', 'Enmiendas de Suelo', 'Kilogramo'),
(846, 'AG60002', 'Acttra plutella', 'Enmiendas de Suelo', 'Litro'),
(847, 'AG60003', 'Alibio BPG-plus', 'Enmiendas de Suelo', 'Kilogramo'),
(848, 'AG60004', 'Kelproot extracto de algas', 'Fertilizantes', 'Litro'),
(849, 'AG60005', 'Mastersoil', 'Enmiendas de Suelo', 'Litro'),
(850, 'AG60006', 'Orthosoil-36', 'Fertilizantes', 'Litro'),
(851, 'AG60007', 'Promesol 5X', 'Fertilizantes', 'Litro'),
(852, 'AG60008', 'Soil pro', 'Fertilizantes', 'Litro'),
(853, 'AG60009', 'Agromil plus', 'Fertilizantes', 'Litro'),
(854, 'AG60010', 'Humiplex', 'Fertilizantes', 'Kilogramo'),
(855, 'AG60011', 'Leoblender pro', 'Enmiendas de Suelo', 'Kilogramo'),
(856, 'AG60012', 'Composta', 'Enmiendas de Suelo', 'MTQ - Metro c?bico'),
(857, 'AG60013', 'Promesol Ca+', 'Fertilizantes', 'Litro'),
(858, 'AG60014', 'Legro SF Organic', 'Sustrato', 'Kilogramo'),
(859, 'AG60015', 'LOMBRICOMPOSTA', 'Enmiendas de Suelo', 'MTQ - Metro c?bico'),
(860, 'AG60016', 'coco', 'Enmiendas de Suelo', 'Kilogramo'),
(861, 'AG60017', 'Sustrato de coco', 'Sustrato', 'Litro'),
(862, 'AG60018', 'Sustrato de coco en paquete', 'Sustrato', 'Kilogramo'),
(863, 'AG70001', 'Bioamin', 'Fertilizantes', 'Litro'),
(864, 'AG70002', 'Ethrel', 'Fertilizantes', 'Litro'),
(865, 'AG70003', 'Nutrisorb L', 'Fertilizantes', 'Litro'),
(866, 'AG70004', 'Stimplex', 'Fertilizantes', 'Litro'),
(867, 'AG70005', 'Raizal de upl', 'Reguladores de Crecimiento', 'Unidad'),
(868, 'AG70006', 'Raizal de upl', 'Fertilizantes', 'Kilogramo'),
(869, 'AG70007', 'Plantafol 0-25-50', 'Fertilizantes', 'Kilogramo'),
(870, 'AG70008', 'Diazistar 25 CE', 'Insecticidas', 'Litro'),
(871, 'AG70009', 'hidromix', 'Fertilizantes', 'Kilogramo'),
(872, 'AG70010', 'brexil Combi', 'Fertilizantes', 'Kilogramo'),
(873, 'AG70011', 'Benefit PZ BLOQUEADO', 'Reguladores de Crecimiento', 'Kilogramo'),
(874, 'AG70012', 'Benefit PZ', 'Fertilizantes', 'Litro'),
(875, 'AG70013', 'Talete', 'Fertilizantes', 'Litro'),
(876, 'AG70014', 'Plantafol 10-54-10', 'Fertilizantes', 'Kilogramo'),
(877, 'AG70015', 'Cytokin', 'Fertilizantes', 'Litro'),
(878, 'AG70099', 'Plantafol 5-15-45', 'Fertilizantes', 'Kilogramo'),
(879, 'AG70100', 'SWEET', 'Reguladores de Crecimiento', 'Litro'),
(880, 'AG70101', 'Kelpak', 'Fertilizantes', 'Litro'),
(881, 'AG70102', 'ATP UP', 'Reguladores de Crecimiento', 'Litro'),
(882, 'AG70105', 'Metamin Max', 'Fertilizantes', 'Kilogramo'),
(883, 'AG80001', 'Acido citrico', 'Acidificante', 'Kilogramo'),
(884, 'AG80002', 'Acido Nitrico', 'Acidificante', 'Litro'),
(885, 'AG80003', 'Acido sulfurico al 98% SC', 'Acidificante', 'Litro'),
(886, 'AG80004', 'Actigard 50GS', 'Reguladores de Crecimiento', 'Kilogramo'),
(887, 'AG80005', 'Agua destilada', 'Reactivos', 'Litro'),
(888, 'AG80006', 'Alcohol etilico 96 gl', 'Reactivos', 'Litro'),
(889, 'AG80007', 'Amino-maxi mix pq', 'Fertilizantes', 'Kilogramo'),
(890, 'AG80008', 'AQX19', 'Insecticidas', 'Litro'),
(891, 'AG80009', 'Atonik Antiestresante', 'Fertilizantes', 'Litro'),
(892, 'AG80010', 'Azucar', 'Atrayente', 'Kilogramo'),
(893, 'AG80011', 'Bioaktiv', 'Fertilizantes', 'Litro'),
(894, 'AG80012', 'Bioaseptik', 'Fungicidas Bactericidas', 'Litro'),
(895, 'AG80013', 'Blite free f-05', 'Otros', 'Litro'),
(896, 'AG80014', 'Buckman', 'Desinfecci?n de suelos', 'Litro'),
(897, 'AG80015', 'Buckman bl-1480', 'Desinfecci?n de suelos', 'Litro'),
(898, 'AG80016', 'Cocacola', 'Mezclas', 'Litro'),
(899, 'AG80017', 'Completior', 'Fertilizantes', 'Litro'),
(900, 'AG80018', 'Cystar', 'Fertilizantes', 'Litro'),
(901, 'AG80019', 'Exu- root', 'Fertilizantes', 'Litro'),
(902, 'AG80020', 'Fulvex', 'Fertilizantes', 'Litro'),
(903, 'AG80021', 'Glumix Irrigation', 'Otros', 'Kilogramo'),
(904, 'AG80022', 'Imex Adhesive', 'Atrayente', 'Litro'),
(905, 'AG80023', 'Lida Vital', 'Fertilizantes', 'Litro'),
(906, 'AG80024', 'Maiz berrendo poncho', 'Otros', 'Kilogramo'),
(907, 'AG80025', 'Maiz hibrido', 'Otros', 'Kilogramo'),
(908, 'AG80026', 'Maya magic 2001', 'Fertilizantes', 'Litro'),
(909, 'AG80027', 'Mc set', 'Fertilizantes', 'Litro'),
(910, 'AG80028', 'Melaza agricola', 'Atrayente', 'Litro'),
(911, 'AG80029', 'Mezcla casas de altos', 'Mezclas', 'Kilogramo'),
(912, 'AG80030', 'Mezcla fisica p/maiz', 'Mezclas', 'Kilogramo'),
(913, 'AG80031', 'Mycoup', 'Otros', 'Kilogramo'),
(914, 'AG80032', 'Nomite', 'Otros', 'Litro'),
(915, 'AG80033', 'Oromax', 'Insecticidas', 'Litro'),
(916, 'AG80034', 'Peroxido de hidrogeno', 'Fungicidas Bactericidas', 'Litro'),
(917, 'AG80035', 'Politec', 'Otros', 'Litro'),
(918, 'AG80036', 'Rental', 'Otros', 'Litro'),
(919, 'AG80037', 'Rooter', 'Otros', 'Litro'),
(920, 'AG80038', 'Sal', 'Acidificante', 'Kilogramo'),
(921, 'AG80039', 'Salvado de Trigo', 'Atrayente', 'Kilogramo'),
(922, 'AG80040', 'Semilla de avena', 'Otros', 'Kilogramo'),
(923, 'AG80041', 'Semilla de pasto', 'Otros', 'Kilogramo'),
(924, 'AG80042', 'Semilla rodes', 'Otros', 'Kilogramo'),
(925, 'AG80043', 'silwt eco', 'Coadyuvantes', 'Litro'),
(926, 'AG80044', 'Softguard', 'Fertilizantes', 'Litro'),
(927, 'AG80045', 'Sop Soluble', 'Fertilizantes', 'Kilogramo'),
(928, 'AG80046', 'Spektron XT', 'Otros', 'Litro'),
(929, 'AG80047', 'Storm', 'Rodenticida', 'Kilogramo'),
(930, 'AG80048', 'Stymulus Maxx', 'Fertilizantes', 'Litro'),
(931, 'AG80049', 'Supaactiv', 'Fertilizantes', 'Litro'),
(932, 'AG80050', 'Talocuper', 'Fertilizantes', 'Litro'),
(933, 'AG80051', 'Termogreen Vehivculo', 'Coadyuvantes', 'Litro'),
(934, 'AG80052', 'Trichosym Bio', 'Otros', 'Kilogramo'),
(935, 'AG80053', 'Vegex clean Soil', 'Otros', 'Litro'),
(936, 'AG80054', 'Metam sodio unificado', 'Desinfecci?n de suelos', 'Litro'),
(937, 'AG80055', 'Charger Plex', 'Fertilizantes', 'Litro'),
(938, 'AG80056', 'Alibio BPG foliar', 'Enmiendas de Suelo', 'Kilogramo'),
(939, 'AG80057', 'Maiz canguro aceleron', 'Otros', 'Kilogramo'),
(940, 'AG80058', 'Maiz H?brido ASPROS (BCHL HERCULES)', 'Otros', 'Kilogramo'),
(941, 'AG80059', 'Aceite Cristal', 'Coadyuvantes', 'Litro'),
(942, 'AG80060', 'Regensoil WP', 'Enmiendas de Suelo', 'Kilogramo'),
(944, 'AG80062', 'Bioplague', 'Otros', 'Litro'),
(945, 'AG80063', 'Scarygarlic plus', 'Otros', 'Litro'),
(946, 'AG80064', 'Florone Atlantica', 'Fertilizantes', 'Litro'),
(947, 'AG80065', 'Valagro', 'Otros', 'Litro'),
(948, 'AG80066', 'Sorgo en grano', 'Atrayente', 'Kilogramo'),
(949, 'AG80067', 'Suprerbrotal de seipasa', 'Fertilizantes', 'Litro'),
(950, 'AG80068', 'Silwet eco de Arysta', 'Otros', 'Z68 - Frasco 500ml'),
(951, 'AG80069', 'Biodett 450', 'Otros', 'Litro'),
(952, 'AG80070', 'Biodett Oxy', 'Otros', 'Litro'),
(953, 'AG80071', 'ENRAIZMAX', 'Fertilizantes', 'Litro'),
(955, 'AG81035', 'Sportak 45 ce', 'Fungicidas Bactericidas', 'Litro'),
(956, 'AG90001', 'Mezcla especial  18-12-10+EM+MO', 'Mezclas', 'Kilogramo'),
(957, 'AG90002', 'M&T N1', 'Fertilizantes', 'Litro'),
(958, 'AG90003', 'Humus d?leonardita RESICO', 'Fertilizantes', 'Litro'),
(959, 'AG90004', 'Acido Fulvico', 'Fertilizantes', 'Kilogramo'),
(960, 'AG90005', 'Saf-T-Side', 'Insecticidas', 'Litro'),
(961, 'AG90006', 'PH Organic', 'Coadyuvantes', 'Litro'),
(962, 'AG90015', 'Packhard', 'Fertilizantes', 'Litro'),
(963, 'AJ10240', 'Solub 45 (AJUSTE)', 'Fertilizantes', 'Kilogramo'),
(2104, 'RG10316', 'Seaweed-25', 'Fertilizantes', 'Litro\r'),
(2112, 'AG10642', 'Yara Mila STAR', 'Fertilizante', 'Kilogramo'),
(2113, '', 'Nitrato de potasio NKS UNIFICADO', 'Fertilizantes', ' Kilogramo\r'),
(2114, '', 'Fermento de piña', 'Atrayente', 'Litro\r'),
(2115, 'AG90019', 'Harvanta Pro', 'insecticida', 'Litro'),
(2116, 'RG0112', 'Cinta Aquatrax', 'Cinta Aquatrax 5a5060467 5/8 10CM', 'Unidad'),
(2117, 'RG10315', 'NOVATEC', 'Fertilizante', 'Kilogramo'),
(2118, 'AG90020', 'Mezcla especial 18-12-10+EM+MO CLORO7.7', 'Mezcla especial 18-12-10+EM+MO CLORO7.7\r\nBULTO DE 25 kg', 'Kilogramo'),
(2119, 'AG80073', 'Maiz PIONEER hibrido P32208 md16 f12', 'Maiz PIONEER hibrido P32208 md16 f12\r\nbulto de 24.28 kg', 'Kilogramo'),
(2120, 'AG21181', 'Arquia 18 CE', 'Insecticida', 'Litro'),
(2121, 'AG21182', 'Agrimectin', 'Insecticida', 'Litro'),
(2122, 'AG24038', 'Takle 360', 'Insecticida', 'Litro');

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `productos_solicitud_completa`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `productos_solicitud_completa` (
`id_solicitud` int(11)
,`Solicitante` varchar(50)
,`empresa` varchar(25)
,`fechaSolicitud` varchar(30)
,`fechaEntrega` varchar(30)
,`ranchoDestino` varchar(20)
,`centroCoste` varchar(50)
,`temporada` varchar(20)
,`id_sap` varchar(15)
,`nombreProducto` varchar(255)
,`cantidad` decimal(10,2)
,`unidad_medida` varchar(10)
);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `push_subscriptions`
--

CREATE TABLE `push_subscriptions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `endpoint` text NOT NULL,
  `p256dh` varchar(255) NOT NULL,
  `auth` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ranchos`
--

CREATE TABLE `ranchos` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `rancho` varchar(200) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `ranchos`
--

INSERT INTO `ranchos` (`id`, `id_empresa`, `rancho`, `status`) VALUES
(2, 3, 'Atemajac', 1),
(3, 4, 'Seccion 7 Fresas', 1),
(4, 3, 'Ahualulco', 1),
(5, 1, 'Casas de Altos', 1),
(6, 1, 'Romero', 1),
(7, 1, 'Potrero', 1),
(8, 2, 'Ojo de Agua', 1),
(9, 2, 'La Loma', 1),
(10, 2, 'Zapote', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recetas`
--

CREATE TABLE `recetas` (
  `id_receta` int(11) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `presentacion` int(11) NOT NULL COMMENT 'precentacion de receta ejemplo 50L',
  `unidad_medida` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `recetas`
--

INSERT INTO `recetas` (`id_receta`, `nombre`, `descripcion`, `presentacion`, `unidad_medida`) VALUES
(1, 'Coca Cola', 'Receta para el cultivo de hortalizas con fertilizantes orgánicos y control de plagas.', 50, 'litro'),
(2, 'Receta para Cultivo de Maíz', 'Receta para cultivar maíz utilizando fertilizantes químicos y control de maleza.', 50, 'litro'),
(3, 'Receta para Cultivo de Tomate', 'Receta específica para el cultivo de tomate con fungicidas y nutrientes adecuados.', 50, 'litro'),
(4, 'Receta para Trigo', 'Receta para cultivo de trigo utilizando herbicidas y abono de liberación lenta.', 50, 'litro'),
(5, 'Receta para Frutales', 'Receta para cultivar frutales, con pesticidas y control de hongos.', 50, 'litro');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recetas_productos`
--

CREATE TABLE `recetas_productos` (
  `id_receta` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `unidad_medida` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `status` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `nombre`, `descripcion`, `status`) VALUES
(1, 'super_admin', 'Administrador del sistema', 1),
(2, 'encargado_de_mezclas', 'Encargado de mezclas', 1),
(3, 'solicitante', 'Usuario solicitante', 1),
(4, 'solicita2', 'Usuario solicitante nivel 2', 1),
(5, 'supervisor', 'Supervisor de área', 1),
(6, 'administrativo', 'Personal administrativo', 1),
(7, 'encargado_almacen', 'Administrador de mezclas', 1),
(8, 'activos_fijos', 'Encargado de activos fijos', 1),
(9, 'produccion', 'Encargado de produccion', 1),
(10, 'combustibles', 'encargado de entradas, salidas y registro de combustibles', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `solicitudes`
--

CREATE TABLE `solicitudes` (
  `id` int(11) NOT NULL,
  `folio` varchar(50) NOT NULL,
  `cantidad` varchar(25) DEFAULT NULL,
  `idCentroCoste` int(11) NOT NULL,
  `descripcion` varchar(250) DEFAULT NULL,
  `empresa` varchar(25) NOT NULL,
  `fechaSolicitud` varchar(30) NOT NULL,
  `idUsuarioSolicita` int(11) NOT NULL,
  `idUsuarioMezcla` int(11) NOT NULL,
  `imagenEntrega` varchar(250) DEFAULT NULL,
  `metodoAplicacion` varchar(30) DEFAULT NULL,
  `notaMezcla` varchar(150) DEFAULT NULL,
  `presentacion` varchar(20) NOT NULL,
  `ranchoDestino` varchar(20) NOT NULL,
  `status` varchar(20) NOT NULL,
  `temporada` varchar(20) NOT NULL,
  `variedad` varchar(100) NOT NULL,
  `fechaEntrega` varchar(30) DEFAULT NULL,
  `porcentajes` varchar(100) NOT NULL,
  `respuestaSolicitud` varchar(100) DEFAULT NULL,
  `respuestaMezclador` varchar(100) DEFAULT NULL,
  `motivoCancelacion` varchar(100) DEFAULT NULL,
  `confirmacion` varchar(20) NOT NULL,
  `idUsuarioValida` int(11) DEFAULT NULL,
  `fechaAplicacion` varchar(30) NOT NULL,
  `idTipoAplicacion` int(11) NOT NULL,
  `idAplicacion` int(11) NOT NULL,
  `validacion` tinyint(1) NOT NULL DEFAULT 0,
  `fechaProgramadaValidacion` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `solicitudes_completadas`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `solicitudes_completadas` (
`id_solicitud` int(11)
,`idUsuarioSolicita` int(11)
,`usuario` varchar(50)
,`empresa` varchar(25)
,`rancho` varchar(20)
,`temporada` varchar(20)
,`Name_exp_7` varchar(50)
);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `solicitud_receta`
--

CREATE TABLE `solicitud_receta` (
  `id_receta` int(11) NOT NULL,
  `id_solicitud` int(11) NOT NULL,
  `id_producto` int(11) DEFAULT NULL,
  `unidad_medida` varchar(10) NOT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `status` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `temporada`
--

CREATE TABLE `temporada` (
  `id` int(11) NOT NULL,
  `temporada` varchar(20) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `temporada`
--

INSERT INTO `temporada` (`id`, `temporada`, `status`) VALUES
(1, 'Julio24-Junio25', 1),
(2, 'Julio25-Junio26', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipo_aplicacion`
--

CREATE TABLE `tipo_aplicacion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

--
-- Volcado de datos para la tabla `tipo_aplicacion`
--

INSERT INTO `tipo_aplicacion` (`id`, `nombre`, `status`) VALUES
(1, 'Plaga', 1),
(2, 'Nutricion', 1),
(3, 'Enfermedad', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `usuario` varchar(255) NOT NULL,
  `email` varchar(100) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `password` varchar(250) NOT NULL,
  `rol` varchar(255) NOT NULL,
  `empresa` varchar(50) NOT NULL,
  `ranchos` varchar(100) NOT NULL,
  `variedad` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `vista_mezclas_normalizada`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `vista_mezclas_normalizada` (
`id` int(11)
,`folio` varchar(50)
,`cantidad_original` varchar(25)
,`cantidad_normalizada` decimal(10,2)
,`idCentroCoste` int(11)
,`centroCoste` varchar(20)
,`descripcion` varchar(250)
,`empresa` varchar(25)
,`fechaSolicitud` varchar(30)
,`idUsuarioSolicita` int(11)
,`nombre` varchar(50)
,`idUsuarioMezcla` int(11)
,`imagenEntrega` varchar(250)
,`metodoAplicacion` varchar(30)
,`notaMezcla` varchar(150)
,`presentacion` varchar(20)
,`ranchoDestino` varchar(20)
,`status` varchar(20)
,`temporada` varchar(20)
,`variedad` varchar(100)
,`fechaEntrega` varchar(30)
,`porcentajes` varchar(100)
,`respuestaSolicitud` varchar(100)
,`respuestaMezclador` varchar(100)
,`motivoCancelacion` varchar(100)
,`confirmacion` varchar(20)
,`idUsuarioValida` int(11)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `vista_nsc_nomrmalizada`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `vista_nsc_nomrmalizada` (
`id` int(11)
,`folio` varchar(50)
,`cantidad_normalizada` decimal(10,2)
,`idCentroCoste` int(11)
,`centroCoste` varchar(20)
,`descripcion` varchar(250)
,`empresa` varchar(25)
,`fechaSolicitud` varchar(30)
,`idUsuarioSolicita` int(11)
,`nombre` varchar(50)
,`idUsuarioMezcla` int(11)
,`imagenEntrega` varchar(250)
,`metodoAplicacion` varchar(30)
,`notaMezcla` varchar(150)
,`presentacion` varchar(20)
,`ranchoDestino` varchar(20)
,`status` varchar(20)
,`temporada` varchar(20)
,`variedad` varchar(100)
,`fechaEntrega` varchar(30)
,`porcentajes` varchar(100)
,`respuestaSolicitud` varchar(100)
,`respuestaMezclador` varchar(100)
,`motivoCancelacion` varchar(100)
,`confirmacion` varchar(20)
,`idUsuarioValida` int(11)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `vista_reporte_mezclas_detallado`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `vista_reporte_mezclas_detallado` (
`id_solicitud` int(11)
,`folio` varchar(50)
,`usuario_solicita` varchar(50)
,`fecha_solicitud` varchar(21)
,`fecha_entrega` varchar(10)
,`empresa` varchar(25)
,`ranchoDestino` varchar(20)
,`centroCoste` varchar(50)
,`temporada` varchar(20)
,`status` varchar(20)
,`estado_confirmacion` varchar(10)
,`id_sap` varchar(15)
,`nombre_producto` varchar(255)
,`unidad_medida` varchar(50)
,`cantidad_total` decimal(10,2)
,`variedad` varchar(100)
,`porcentaje` varchar(14)
,`cantidad_por_variedad` varchar(26)
,`total_producto` varchar(56)
,`desglose_completo` mediumtext
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `vista_reporte_mezclas_variedades`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `vista_reporte_mezclas_variedades` (
`id` int(11)
,`folio` varchar(50)
,`usuario_solicita` varchar(50)
,`fecha_solicitud` varchar(21)
,`fecha_entrega` varchar(10)
,`empresa` varchar(25)
,`ranchoDestino` varchar(20)
,`centroCoste` varchar(50)
,`variedades_solicitadas` varchar(100)
,`temporada` varchar(20)
,`cantidad_total_mezcla` varchar(417)
,`presentacion` varchar(20)
,`metodoAplicacion` varchar(30)
,`descripcion` varchar(250)
,`id_sap` varchar(15)
,`nombre_producto` varchar(255)
,`unidad_medida` varchar(50)
,`cantidad_base` varchar(14)
,`desglose_variedades` mediumtext
,`cantidad_total_producto` varchar(56)
,`porcentajes_variedades` mediumtext
,`status` varchar(20)
,`estado_confirmacion` varchar(10)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `vista_solicitudes_desglosadas_s`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `vista_solicitudes_desglosadas_s` (
`id_solicitud` int(11)
,`folio` varchar(50)
,`usuario_solicita` varchar(50)
,`fecha_solicitud` varchar(21)
,`fecha_entrega` varchar(10)
,`empresa` varchar(25)
,`ranchoDestino` varchar(20)
,`centroCoste` varchar(50)
,`temporada` varchar(20)
,`id_sap` varchar(15)
,`nombre_producto` varchar(255)
,`unidad_medida` varchar(50)
,`cantidad_total_solicitada` decimal(10,2)
,`variedad` varchar(100)
,`porcentaje_variedad` varchar(14)
,`cantidad_por_variedad` varchar(26)
,`total_producto` decimal(41,2)
,`desglose_variedades` mediumtext
,`status` varchar(20)
,`metodoAplicacion` varchar(30)
,`estado_confirmacion` varchar(20)
,`descripcion` varchar(250)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_reporte_rancho_mensual`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_reporte_rancho_mensual` (
`anio` int(4)
,`mes` int(2)
,`id_rancho` int(11)
,`nombre_rancho` varchar(200)
,`sectores_fertilizados` bigint(21)
,`total_fertilizaciones` bigint(21)
,`hectareas_totales_sectores` double(19,2)
,`hectareas_regadas` double(19,2)
,`litros_totales_aplicados` decimal(32,2)
,`tanques_usados` bigint(21)
);

-- --------------------------------------------------------

--
-- Estructura para la vista `activosbaja`
--
DROP TABLE IF EXISTS `activosbaja`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `activosbaja`  AS SELECT `equipos`.`id` AS `id`, `equipos`.`no_economico` AS `no_economico`, `equipos`.`equipo` AS `equipo`, `equipos`.`marca` AS `marca`, `equipos`.`modelo` AS `modelo`, `equipos`.`ns` AS `ns`, `equipos`.`tag` AS `tag`, `equipos`.`url_factura` AS `url_factura`, `equipos`.`foto` AS `foto`, `equipos`.`empresa_pertenece` AS `empresa_pertenece`, `equipos`.`centro_coste` AS `centro_coste`, date_format(`equipos`.`fecha_baja`,'%Y-%m-%d') AS `fecha_baja`, `equipos`.`documento_baja` AS `documento_baja`, replace(trim(both '\0' from `equipos`.`status`),'\0','') AS `status` FROM `equipos` WHERE `equipos`.`status` = 'baja' ;

-- --------------------------------------------------------

--
-- Estructura para la vista `activos_fijos`
--
DROP TABLE IF EXISTS `activos_fijos`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `activos_fijos`  AS SELECT `e`.`id` AS `id`, `e`.`equipo` AS `equipo`, `e`.`marca` AS `marca`, `e`.`modelo` AS `modelo`, `e`.`no_economico` AS `no_economico`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`url_factura` AS `url_factura`, `e`.`foto` AS `foto`, `e`.`empresa_pertenece` AS `empresa_pertenece`, `e`.`centro_coste` AS `centro_coste`, `e`.`documento_baja` AS `documento_baja`, `e`.`status` AS `status`, date_format(`a`.`fecha_asignacion`,'%Y-%m-%d') AS `fecha_asignacion`, date_format(`a`.`fecha_devolucion`,'%Y-%m-%d') AS `fecha_devolucion`, `a`.`responsiva` AS `responsiva`, `a`.`ubicacion` AS `ubicacion`, `em`.`empleado_id` AS `empleado_id`, concat_ws(' ',`em`.`nombre`,`em`.`apellido_paterno`,`em`.`apellido_materno`) AS `nombre`, `em`.`departamento` AS `departamento`, `h`.`motivo` AS `motivo`, `em`.`id` AS `id_empleado`, date_format(`h`.`fecha_registro`,'%Y-%m-%d') AS `fecha_registro` FROM (((`equipos` `e` left join `asignaciones` `a` on(`e`.`id` = `a`.`id_equipo` and `a`.`fecha_devolucion` is null)) left join `empleados` `em` on(`a`.`id_empleado` = `em`.`id`)) left join `historial_equipo` `h` on(`h`.`id_equipo` = `e`.`id` and `h`.`id` = (select max(`h2`.`id`) from `historial_equipo` `h2` where `h2`.`id_equipo` = `e`.`id`))) ;

-- --------------------------------------------------------

--
-- Estructura para la vista `aignacionesactivo`
--
DROP TABLE IF EXISTS `aignacionesactivo`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `aignacionesactivo`  AS SELECT `d`.`id` AS `asignacion_id`, `d`.`responsiva` AS `responsiva`, `d`.`ubicacion` AS `ubicacion`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`modelo` AS `modelo`, `e`.`marca` AS `marca`, `e`.`equipo` AS `equipo`, `u`.`empleado_id` AS `empleado_id`, `u`.`nombre` AS `nombre`, `u`.`apellido_paterno` AS `apellido_paterno`, `u`.`apellido_materno` AS `apellido_materno`, `e`.`id` AS `equipo_id`, `u`.`id` AS `usuario_id`, `e`.`status` AS `status` FROM ((`asignaciones` `d` left join `equipos` `e` on(`d`.`id_equipo` = `e`.`id`)) left join `empleados` `u` on(`d`.`id_empleado` = `u`.`id`)) WHERE `d`.`estado` = 'asignado' OR `d`.`estado` = 'reparacion' OR `d`.`estado` = 'mantenimiento' ;

-- --------------------------------------------------------

--
-- Estructura para la vista `historial_asigancion`
--
DROP TABLE IF EXISTS `historial_asigancion`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `historial_asigancion`  AS SELECT `d`.`id` AS `asignacion_id`, date_format(`d`.`fecha_asignacion`,'%Y-%m-%d') AS `fecha_asignacion`, date_format(`d`.`fecha_devolucion`,'%Y-%m-%d') AS `fecha_devolucion`, `d`.`responsiva` AS `responsiva`, `d`.`ubicacion` AS `ubicacion`, `e`.`tag` AS `tag`, `e`.`ns` AS `ns`, `e`.`modelo` AS `modelo`, `e`.`marca` AS `marca`, `e`.`equipo` AS `equipo`, `u`.`nombre` AS `nombre`, `e`.`id` AS `equipo_id`, `u`.`id` AS `usuario_id`, `d`.`estado` AS `estado`, `e`.`no_economico` AS `no_economico`, `u`.`empleado_id` AS `empleado_id` FROM ((`asignaciones` `d` left join `equipos` `e` on(`d`.`id_equipo` = `e`.`id`)) left join `empleados` `u` on(`d`.`id_empleado` = `u`.`id`)) WHERE `d`.`estado` = 'recepcion' OR `d`.`estado` = 'cambio' OR `d`.`estado` = 'asignado' ;

-- --------------------------------------------------------

--
-- Estructura para la vista `historial_equipo_vista`
--
DROP TABLE IF EXISTS `historial_equipo_vista`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `historial_equipo_vista`  AS SELECT `d`.`estado` AS `estado`, `d`.`fecha_registro` AS `fecha_registro`, `d`.`motivo` AS `motivo`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`modelo` AS `modelo`, `e`.`marca` AS `marca`, `e`.`equipo` AS `equipo`, `e`.`no_economico` AS `no_economico` FROM (`historial_equipo` `d` left join `equipos` `e` on(`d`.`id_equipo` = `e`.`id`)) ;

-- --------------------------------------------------------

--
-- Estructura para la vista `productos_solicitud_completa`
--
DROP TABLE IF EXISTS `productos_solicitud_completa`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `productos_solicitud_completa`  AS SELECT `s`.`id` AS `id_solicitud`, `u`.`nombre` AS `Solicitante`, `s`.`empresa` AS `empresa`, `s`.`fechaSolicitud` AS `fechaSolicitud`, `s`.`fechaEntrega` AS `fechaEntrega`, `s`.`ranchoDestino` AS `ranchoDestino`, `c`.`centroCoste` AS `centroCoste`, `s`.`temporada` AS `temporada`, `p`.`id_sap` AS `id_sap`, `p`.`nombre` AS `nombreProducto`, `sr`.`cantidad` AS `cantidad`, `sr`.`unidad_medida` AS `unidad_medida` FROM ((((`solicitudes` `s` join `solicitud_receta` `sr` on(`s`.`id` = `sr`.`id_solicitud`)) join `usuarios` `u` on(`s`.`idUsuarioSolicita` = `u`.`id`)) join `centrocoste` `c` on(`s`.`idCentroCoste` = `c`.`id`)) join `productos` `p` on(`sr`.`id_producto` = `p`.`id_producto`)) WHERE `s`.`status` = 'Completada' ;

-- --------------------------------------------------------

--
-- Estructura para la vista `solicitudes_completadas`
--
DROP TABLE IF EXISTS `solicitudes_completadas`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `solicitudes_completadas`  AS SELECT `s`.`id` AS `id_solicitud`, `s`.`idUsuarioSolicita` AS `idUsuarioSolicita`, `us`.`nombre` AS `usuario`, `s`.`empresa` AS `empresa`, `s`.`ranchoDestino` AS `rancho`, `s`.`temporada` AS `temporada`, CASE WHEN `s`.`folio` = 'algo' THEN `s`.`folio` ELSE `s`.`folio` END AS `Name_exp_7` FROM (((`solicitudes` `s` join `solicitud_receta` `sr` on(`s`.`id` = `sr`.`id_solicitud`)) join `usuarios` `us` on(`s`.`idUsuarioSolicita` = `us`.`id`)) join `centrocoste` `cc` on(`s`.`idCentroCoste` = `cc`.`id`)) WHERE `s`.`status` = 'Completada' GROUP BY `sr`.`id_solicitud` ;

-- --------------------------------------------------------

--
-- Estructura para la vista `vista_mezclas_normalizada`
--
DROP TABLE IF EXISTS `vista_mezclas_normalizada`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_mezclas_normalizada`  AS SELECT `s`.`id` AS `id`, CASE WHEN `s`.`folio` is null OR `s`.`folio` = '' OR trim(`s`.`folio`) = '' THEN 'No aplica' ELSE `s`.`folio` END AS `folio`, `s`.`cantidad` AS `cantidad_original`, `NORMALIZAR_CANTIDAD`(`s`.`cantidad`) AS `cantidad_normalizada`, `s`.`idCentroCoste` AS `idCentroCoste`, `c`.`cc` AS `centroCoste`, `s`.`descripcion` AS `descripcion`, `s`.`empresa` AS `empresa`, `s`.`fechaSolicitud` AS `fechaSolicitud`, `s`.`idUsuarioSolicita` AS `idUsuarioSolicita`, `u`.`nombre` AS `nombre`, `s`.`idUsuarioMezcla` AS `idUsuarioMezcla`, `s`.`imagenEntrega` AS `imagenEntrega`, `s`.`metodoAplicacion` AS `metodoAplicacion`, `s`.`notaMezcla` AS `notaMezcla`, `s`.`presentacion` AS `presentacion`, `s`.`ranchoDestino` AS `ranchoDestino`, `s`.`status` AS `status`, `s`.`temporada` AS `temporada`, `s`.`variedad` AS `variedad`, `s`.`fechaEntrega` AS `fechaEntrega`, `s`.`porcentajes` AS `porcentajes`, `s`.`respuestaSolicitud` AS `respuestaSolicitud`, `s`.`respuestaMezclador` AS `respuestaMezclador`, `s`.`motivoCancelacion` AS `motivoCancelacion`, `s`.`confirmacion` AS `confirmacion`, `s`.`idUsuarioValida` AS `idUsuarioValida` FROM ((`solicitudes` `s` join `centrocoste` `c` on(`s`.`idCentroCoste` = `c`.`id`)) join `usuarios` `u` on(`s`.`idUsuarioSolicita` = `u`.`id`)) WHERE `s`.`variedad` is not null AND `s`.`variedad` <> '' AND `s`.`variedad` <> 'NSC' AND `s`.`cantidad` is not null AND `s`.`cantidad` <> '' AND `s`.`presentacion` is not null AND `s`.`presentacion` <> '' ;

-- --------------------------------------------------------

--
-- Estructura para la vista `vista_nsc_nomrmalizada`
--
DROP TABLE IF EXISTS `vista_nsc_nomrmalizada`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_nsc_nomrmalizada`  AS SELECT `solicitudes`.`id` AS `id`, `solicitudes`.`folio` AS `folio`, `NORMALIZAR_CANTIDAD`(case when `solicitudes`.`cantidad` is null or `solicitudes`.`cantidad` = '' or trim(`solicitudes`.`cantidad`) = '' then 0 else `solicitudes`.`cantidad` end) AS `cantidad_normalizada`, `solicitudes`.`idCentroCoste` AS `idCentroCoste`, `c`.`cc` AS `centroCoste`, `solicitudes`.`descripcion` AS `descripcion`, `solicitudes`.`empresa` AS `empresa`, `solicitudes`.`fechaSolicitud` AS `fechaSolicitud`, `solicitudes`.`idUsuarioSolicita` AS `idUsuarioSolicita`, `u`.`nombre` AS `nombre`, `solicitudes`.`idUsuarioMezcla` AS `idUsuarioMezcla`, `solicitudes`.`imagenEntrega` AS `imagenEntrega`, `solicitudes`.`metodoAplicacion` AS `metodoAplicacion`, `solicitudes`.`notaMezcla` AS `notaMezcla`, CASE WHEN `solicitudes`.`presentacion` is null OR `solicitudes`.`presentacion` = '' OR trim(`solicitudes`.`presentacion`) = '' THEN 'No aplica' ELSE `solicitudes`.`presentacion` END AS `presentacion`, `solicitudes`.`ranchoDestino` AS `ranchoDestino`, `solicitudes`.`status` AS `status`, `solicitudes`.`temporada` AS `temporada`, `solicitudes`.`variedad` AS `variedad`, `solicitudes`.`fechaEntrega` AS `fechaEntrega`, `solicitudes`.`porcentajes` AS `porcentajes`, `solicitudes`.`respuestaSolicitud` AS `respuestaSolicitud`, `solicitudes`.`respuestaMezclador` AS `respuestaMezclador`, `solicitudes`.`motivoCancelacion` AS `motivoCancelacion`, `solicitudes`.`confirmacion` AS `confirmacion`, `solicitudes`.`idUsuarioValida` AS `idUsuarioValida` FROM ((`solicitudes` join `centrocoste` `c` on(`solicitudes`.`idCentroCoste` = `c`.`id`)) join `usuarios` `u` on(`solicitudes`.`idUsuarioSolicita` = `u`.`id`)) WHERE `solicitudes`.`variedad` = 'NSC' ;

-- --------------------------------------------------------

--
-- Estructura para la vista `vista_reporte_mezclas_detallado`
--
DROP TABLE IF EXISTS `vista_reporte_mezclas_detallado`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_reporte_mezclas_detallado`  AS WITH numeros AS (SELECT 1 AS `n` UNION ALL SELECT `numeros`.`n`+ 1 AS `n + 1` FROM `numeros` WHERE `numeros`.`n` < 10), variedades_separadas AS (SELECT `s`.`id` AS `id`, `s`.`idCentroCoste` AS `idCentroCoste`, `cc`.`centroCoste` AS `centroCoste`, trim(substring_index(substring_index(`s`.`variedad`,',',`n`.`n`),',',-1)) AS `variedad`, cast(trim(substring_index(substring_index(`s`.`porcentajes`,',',`n`.`n`),',',-1)) as decimal(10,2)) AS `porcentaje` FROM ((`solicitudes` `s` join `centrocoste` `cc` on(`s`.`idCentroCoste` = `cc`.`id`)) join `numeros` `n`) WHERE `n`.`n` <= octet_length(`s`.`variedad`) - octet_length(replace(`s`.`variedad`,',','')) + 1 AND trim(substring_index(substring_index(`s`.`variedad`,',',`n`.`n`),',',-1)) <> '' AND cast(trim(substring_index(substring_index(`s`.`porcentajes`,',',`n`.`n`),',',-1)) as decimal(10,2)) > 0), productos_base AS (SELECT `sr`.`id_solicitud` AS `id_solicitud`, `sr`.`id_producto` AS `id_producto`, `p`.`id_sap` AS `id_sap`, `p`.`nombre` AS `nombre_producto`, `p`.`unidad_medida` AS `unidad_medida`, `sr`.`cantidad` AS `cantidad_base` FROM (`solicitud_receta` `sr` join `productos` `p` on(`sr`.`id_producto` = `p`.`id_producto`))), calculos_por_variedad AS (SELECT `s`.`id` AS `id_solicitud`, `pb`.`id_producto` AS `id_producto`, `pb`.`id_sap` AS `id_sap`, `pb`.`nombre_producto` AS `nombre_producto`, `pb`.`unidad_medida` AS `unidad_medida`, `vs`.`variedad` AS `variedad`, `vs`.`porcentaje` AS `porcentaje`, `pb`.`cantidad_base` AS `cantidad_base`, round(`pb`.`cantidad_base` * `vs`.`porcentaje` / 100,2) AS `cantidad_calculada` FROM ((`solicitudes` `s` join `productos_base` `pb` on(`s`.`id` = `pb`.`id_solicitud`)) join `variedades_separadas` `vs` on(`s`.`id` = `vs`.`id`)))  SELECT `s`.`id` AS `id_solicitud`, `s`.`folio` AS `folio`, `u`.`nombre` AS `usuario_solicita`, date_format(`s`.`fechaSolicitud`,'%Y-%m-%d %H:%i') AS `fecha_solicitud`, date_format(`s`.`fechaEntrega`,'%Y-%m-%d') AS `fecha_entrega`, `s`.`empresa` AS `empresa`, `s`.`ranchoDestino` AS `ranchoDestino`, `cc`.`centroCoste` AS `centroCoste`, `s`.`temporada` AS `temporada`, `s`.`status` AS `status`, CASE WHEN `s`.`confirmacion` = 1 THEN 'Confirmada' ELSE 'Pendiente' END AS `estado_confirmacion`, `cpv`.`id_sap` AS `id_sap`, `cpv`.`nombre_producto` AS `nombre_producto`, `cpv`.`unidad_medida` AS `unidad_medida`, `cpv`.`cantidad_base` AS `cantidad_total`, `cpv`.`variedad` AS `variedad`, format(`cpv`.`porcentaje`,2) AS `porcentaje`, format(`cpv`.`cantidad_calculada`,2) AS `cantidad_por_variedad`, (select format(sum(`cpv2`.`cantidad_calculada`),2) from `calculos_por_variedad` `cpv2` where `cpv2`.`id_solicitud` = `s`.`id` and `cpv2`.`id_producto` = `cpv`.`id_producto`) AS `total_producto`, (select group_concat(concat(`cpv2`.`variedad`,' (',format(`cpv2`.`porcentaje`,2),'%): ',format(`cpv2`.`cantidad_calculada`,2)) order by `cpv2`.`variedad` ASC separator '; ') from `calculos_por_variedad` `cpv2` where `cpv2`.`id_solicitud` = `s`.`id` and `cpv2`.`id_producto` = `cpv`.`id_producto`) AS `desglose_completo` FROM (((`solicitudes` `s` join `usuarios` `u` on(`s`.`idUsuarioSolicita` = `u`.`id`)) join `centrocoste` `cc` on(`s`.`idCentroCoste` = `cc`.`id`)) join `calculos_por_variedad` `cpv` on(`s`.`id` = `cpv`.`id_solicitud`)) WHERE `s`.`status` = 'Pendiente' ORDER BY `s`.`id` DESC, `cpv`.`nombre_producto` ASC, `cpv`.`variedad` ASC`variedad`  ;

-- --------------------------------------------------------

--
-- Estructura para la vista `vista_reporte_mezclas_variedades`
--
DROP TABLE IF EXISTS `vista_reporte_mezclas_variedades`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_reporte_mezclas_variedades`  AS WITH variedades_separadas AS (SELECT `s`.`id` AS `id`, `s`.`idCentroCoste` AS `idCentroCoste`, `cc`.`centroCoste` AS `centroCoste`, trim(substring_index(substring_index(`s`.`variedad`,',',`nums`.`n`),',',-1)) AS `variedad`, cast(trim(substring_index(substring_index(`s`.`porcentajes`,',',`nums`.`n`),',',-1)) as decimal(10,2)) AS `porcentaje` FROM ((`solicitudes` `s` join `centrocoste` `cc` on(`s`.`idCentroCoste` = `cc`.`id`)) join (select 1 AS `n` union all select 2 AS `2` union all select 3 AS `3` union all select 4 AS `4` union all select 5 AS `5`) `nums`) WHERE locate(',',`s`.`variedad`) > 0 AND locate(',',`s`.`porcentajes`) > 0 AND trim(substring_index(substring_index(`s`.`variedad`,',',`nums`.`n`),',',-1)) <> '' AND cast(trim(substring_index(substring_index(`s`.`porcentajes`,',',`nums`.`n`),',',-1)) as decimal(10,2)) > 0), cantidades_por_variedad AS (SELECT `s`.`id` AS `id`, `s`.`folio` AS `folio`, `sr`.`id_producto` AS `id_producto`, `p`.`nombre` AS `nombre`, `p`.`id_sap` AS `id_sap`, `p`.`unidad_medida` AS `unidad_medida`, `vs`.`variedad` AS `variedad`, `vs`.`porcentaje` AS `porcentaje`, `sr`.`cantidad` AS `cantidad_base`, round(`sr`.`cantidad` * `vs`.`porcentaje` / 100,2) AS `cantidad_por_variedad` FROM (((`solicitudes` `s` join `solicitud_receta` `sr` on(`s`.`id` = `sr`.`id_solicitud`)) join `productos` `p` on(`sr`.`id_producto` = `p`.`id_producto`)) join `variedades_separadas` `vs` on(`s`.`id` = `vs`.`id`)) WHERE `s`.`status` = 'Pendiente'), totales_agrupados AS (SELECT `cantidades_por_variedad`.`id` AS `id`, `cantidades_por_variedad`.`id_producto` AS `id_producto`, sum(`cantidades_por_variedad`.`cantidad_por_variedad`) AS `cantidad_total`, group_concat(concat(`cantidades_por_variedad`.`variedad`,' (',format(`cantidades_por_variedad`.`porcentaje`,2),'%): ',format(`cantidades_por_variedad`.`cantidad_por_variedad`,2)) order by `cantidades_por_variedad`.`variedad` ASC separator '; ') AS `desglose_variedades` FROM `cantidades_por_variedad` GROUP BY `cantidades_por_variedad`.`id`, `cantidades_por_variedad`.`id_producto`)  SELECT `s`.`id` AS `id`, `s`.`folio` AS `folio`, `u`.`nombre` AS `usuario_solicita`, date_format(`s`.`fechaSolicitud`,'%Y-%m-%d %H:%i') AS `fecha_solicitud`, date_format(`s`.`fechaEntrega`,'%Y-%m-%d') AS `fecha_entrega`, `s`.`empresa` AS `empresa`, `s`.`ranchoDestino` AS `ranchoDestino`, `cc`.`centroCoste` AS `centroCoste`, `s`.`variedad` AS `variedades_solicitadas`, `s`.`temporada` AS `temporada`, format(`s`.`cantidad`,2) AS `cantidad_total_mezcla`, `s`.`presentacion` AS `presentacion`, `s`.`metodoAplicacion` AS `metodoAplicacion`, `s`.`descripcion` AS `descripcion`, `p`.`id_sap` AS `id_sap`, `p`.`nombre` AS `nombre_producto`, `p`.`unidad_medida` AS `unidad_medida`, format(`sr`.`cantidad`,2) AS `cantidad_base`, `ta`.`desglose_variedades` AS `desglose_variedades`, format(`ta`.`cantidad_total`,2) AS `cantidad_total_producto`, coalesce((select group_concat(concat(`vs`.`variedad`,': ',format(`vs`.`porcentaje`,2),'%') order by `vs`.`variedad` ASC separator '; ') from `variedades_separadas` `vs` where `vs`.`idCentroCoste` = `s`.`idCentroCoste` group by `vs`.`idCentroCoste`),'Sin variedades') AS `porcentajes_variedades`, `s`.`status` AS `status`, CASE WHEN `s`.`confirmacion` = 1 THEN 'Confirmada' ELSE 'Pendiente' END AS `estado_confirmacion` FROM (((((`solicitudes` `s` join `usuarios` `u` on(`s`.`idUsuarioSolicita` = `u`.`id`)) join `centrocoste` `cc` on(`s`.`idCentroCoste` = `cc`.`id`)) join `solicitud_receta` `sr` on(`s`.`id` = `sr`.`id_solicitud`)) join `productos` `p` on(`sr`.`id_producto` = `p`.`id_producto`)) join `totales_agrupados` `ta` on(`s`.`id` = `ta`.`id` and `sr`.`id_producto` = `ta`.`id_producto`)) WHERE `s`.`status` = 'Pendiente' ORDER BY `s`.`id` DESC, `p`.`nombre` ASC`nombre`  ;

-- --------------------------------------------------------

--
-- Estructura para la vista `vista_solicitudes_desglosadas_s`
--
DROP TABLE IF EXISTS `vista_solicitudes_desglosadas_s`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_solicitudes_desglosadas_s`  AS WITH numeros AS (SELECT 1 AS `n` UNION ALL SELECT `numeros`.`n`+ 1 AS `n + 1` FROM `numeros` WHERE `numeros`.`n` < 10), variedades_desglosadas AS (SELECT `s`.`id` AS `id`, `s`.`idCentroCoste` AS `idCentroCoste`, trim(substring_index(substring_index(`s`.`variedad`,',',`n`.`n`),',',-1)) AS `variedad`, cast(trim(substring_index(substring_index(coalesce(`s`.`porcentajes`,'100'),',',`n`.`n`),',',-1)) as decimal(10,2)) AS `porcentaje` FROM ((`solicitudes` `s` join `numeros` `n`) left join `centrocoste` `vc` on(`s`.`idCentroCoste` = `vc`.`id`)) WHERE `n`.`n` <= octet_length(`s`.`variedad`) - octet_length(replace(`s`.`variedad`,',','')) + 1 AND trim(substring_index(substring_index(`s`.`variedad`,',',`n`.`n`),',',-1)) <> ''), productos_solicitud AS (SELECT `sr`.`id_solicitud` AS `id_solicitud`, `p`.`id_sap` AS `id_sap`, `p`.`nombre` AS `nombre_producto`, `p`.`unidad_medida` AS `unidad_medida`, `sr`.`cantidad` AS `cantidad_base`, `p`.`id_producto` AS `id_producto` FROM (`solicitud_receta` `sr` join `productos` `p` on(`sr`.`id_producto` = `p`.`id_producto`))), cantidades_por_variedad AS (SELECT `vd`.`id` AS `id_solicitud`, `vd`.`variedad` AS `variedad`, `vd`.`porcentaje` AS `porcentaje`, `ps`.`id_sap` AS `id_sap`, `ps`.`nombre_producto` AS `nombre_producto`, `ps`.`unidad_medida` AS `unidad_medida`, `ps`.`cantidad_base` AS `cantidad_base`, round(`ps`.`cantidad_base` * `vd`.`porcentaje` / 100,2) AS `cantidad_variedad` FROM (`variedades_desglosadas` `vd` join `productos_solicitud` `ps` on(`vd`.`id` = `ps`.`id_solicitud`))), totales_producto AS (SELECT `cantidades_por_variedad`.`id_solicitud` AS `id_solicitud`, `cantidades_por_variedad`.`id_sap` AS `id_sap`, `cantidades_por_variedad`.`nombre_producto` AS `nombre_producto`, sum(`cantidades_por_variedad`.`cantidad_variedad`) AS `total_producto`, group_concat(concat(`cantidades_por_variedad`.`variedad`,' (',format(`cantidades_por_variedad`.`porcentaje`,2),'%): ',format(`cantidades_por_variedad`.`cantidad_variedad`,2),' ',`cantidades_por_variedad`.`unidad_medida`) order by `cantidades_por_variedad`.`variedad` ASC separator '\n') AS `desglose_variedades` FROM `cantidades_por_variedad` GROUP BY `cantidades_por_variedad`.`id_solicitud`, `cantidades_por_variedad`.`id_sap`, `cantidades_por_variedad`.`nombre_producto`, `cantidades_por_variedad`.`unidad_medida`)  SELECT `s`.`id` AS `id_solicitud`, `s`.`folio` AS `folio`, `u`.`nombre` AS `usuario_solicita`, date_format(`s`.`fechaSolicitud`,'%d/%m/%Y %H:%i') AS `fecha_solicitud`, date_format(`s`.`fechaEntrega`,'%d/%m/%Y') AS `fecha_entrega`, `s`.`empresa` AS `empresa`, `s`.`ranchoDestino` AS `ranchoDestino`, `cc`.`centroCoste` AS `centroCoste`, `s`.`temporada` AS `temporada`, `cv`.`id_sap` AS `id_sap`, `cv`.`nombre_producto` AS `nombre_producto`, `cv`.`unidad_medida` AS `unidad_medida`, `cv`.`cantidad_base` AS `cantidad_total_solicitada`, `cv`.`variedad` AS `variedad`, format(`cv`.`porcentaje`,2) AS `porcentaje_variedad`, format(`cv`.`cantidad_variedad`,2) AS `cantidad_por_variedad`, `tp`.`total_producto` AS `total_producto`, `tp`.`desglose_variedades` AS `desglose_variedades`, `s`.`status` AS `status`, `s`.`metodoAplicacion` AS `metodoAplicacion`, `s`.`confirmacion` AS `estado_confirmacion`, `s`.`descripcion` AS `descripcion` FROM ((((`solicitudes` `s` join `usuarios` `u` on(`s`.`idUsuarioSolicita` = `u`.`id`)) join `centrocoste` `cc` on(`s`.`idCentroCoste` = `cc`.`id`)) join `cantidades_por_variedad` `cv` on(`s`.`id` = `cv`.`id_solicitud`)) join `totales_producto` `tp` on(`s`.`id` = `tp`.`id_solicitud` and `cv`.`id_sap` = `tp`.`id_sap`)) WHERE `s`.`status` = 'Completada' ORDER BY `s`.`id` DESC, `cv`.`nombre_producto` ASC, `cv`.`variedad` ASC`variedad`  ;

-- --------------------------------------------------------

--
-- Estructura para la vista `v_reporte_rancho_mensual`
--
DROP TABLE IF EXISTS `v_reporte_rancho_mensual`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_reporte_rancho_mensual`  AS SELECT year(`f`.`fecha`) AS `anio`, month(`f`.`fecha`) AS `mes`, `r`.`id` AS `id_rancho`, `r`.`rancho` AS `nombre_rancho`, count(distinct `s`.`id`) AS `sectores_fertilizados`, count(distinct `f`.`id`) AS `total_fertilizaciones`, round(sum(`s`.`hectareas`),2) AS `hectareas_totales_sectores`, round(sum(`s`.`hectareas` * 1),2) AS `hectareas_regadas`, round(sum(`dft`.`litros_aplicados`),2) AS `litros_totales_aplicados`, count(distinct `dft`.`id_tanque_preparado`) AS `tanques_usados` FROM (((`fertilizaciones` `f` join `sectores` `s` on(`f`.`id_sector` = `s`.`id`)) join `ranchos` `r` on(`s`.`id_rancho` = `r`.`id`)) left join `detalle_fertilizacion_tanques` `dft` on(`f`.`id` = `dft`.`id_fertilizacion`)) GROUP BY year(`f`.`fecha`), month(`f`.`fecha`), `r`.`id`, `r`.`rancho` ;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `aplicaciones`
--
ALTER TABLE `aplicaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idTipoAplicacion` (`id_tipo_aplicacion`);

--
-- Indices de la tabla `asignaciones`
--
ALTER TABLE `asignaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`id_empleado`),
  ADD KEY `id_equipo` (`id_equipo`);

--
-- Indices de la tabla `centrocoste`
--
ALTER TABLE `centrocoste`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `departamentos`
--
ALTER TABLE `departamentos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `empleados`
--
ALTER TABLE `empleados`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `empresas`
--
ALTER TABLE `empresas`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `equipos`
--
ALTER TABLE `equipos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `estadousuarios`
--
ALTER TABLE `estadousuarios`
  ADD PRIMARY KEY (`idEstado`);

--
-- Indices de la tabla `historial_equipo`
--
ALTER TABLE `historial_equipo`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_equipo` (`id_equipo`);

--
-- Indices de la tabla `metodo_aplicacion`
--
ALTER TABLE `metodo_aplicacion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `presentacion`
--
ALTER TABLE `presentacion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`),
  ADD KEY `idx_productos_id` (`id_producto`);

--
-- Indices de la tabla `push_subscriptions`
--
ALTER TABLE `push_subscriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `ranchos`
--
ALTER TABLE `ranchos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_rancho` (`id_empresa`);

--
-- Indices de la tabla `recetas`
--
ALTER TABLE `recetas`
  ADD PRIMARY KEY (`id_receta`);

--
-- Indices de la tabla `recetas_productos`
--
ALTER TABLE `recetas_productos`
  ADD PRIMARY KEY (`id_receta`,`id_producto`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `solicitudes`
--
ALTER TABLE `solicitudes`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `solicitud_receta`
--
ALTER TABLE `solicitud_receta`
  ADD PRIMARY KEY (`id_receta`),
  ADD KEY `id_solicitud` (`id_solicitud`,`id_producto`),
  ADD KEY `id_producto` (`id_producto`),
  ADD KEY `idx_solicitud_receta_id_solicitud` (`id_solicitud`);

--
-- Indices de la tabla `temporada`
--
ALTER TABLE `temporada`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tipo_aplicacion`
--
ALTER TABLE `tipo_aplicacion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario` (`usuario`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `aplicaciones`
--
ALTER TABLE `aplicaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `asignaciones`
--
ALTER TABLE `asignaciones`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `centrocoste`
--
ALTER TABLE `centrocoste`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=75;

--
-- AUTO_INCREMENT de la tabla `departamentos`
--
ALTER TABLE `departamentos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `empleados`
--
ALTER TABLE `empleados`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=226;

--
-- AUTO_INCREMENT de la tabla `empresas`
--
ALTER TABLE `empresas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `equipos`
--
ALTER TABLE `equipos`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=192;

--
-- AUTO_INCREMENT de la tabla `historial_equipo`
--
ALTER TABLE `historial_equipo`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `metodo_aplicacion`
--
ALTER TABLE `metodo_aplicacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `presentacion`
--
ALTER TABLE `presentacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id_producto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2126;

--
-- AUTO_INCREMENT de la tabla `push_subscriptions`
--
ALTER TABLE `push_subscriptions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `ranchos`
--
ALTER TABLE `ranchos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `recetas`
--
ALTER TABLE `recetas`
  MODIFY `id_receta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `solicitudes`
--
ALTER TABLE `solicitudes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `solicitud_receta`
--
ALTER TABLE `solicitud_receta`
  MODIFY `id_receta` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `temporada`
--
ALTER TABLE `temporada`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `tipo_aplicacion`
--
ALTER TABLE `tipo_aplicacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `aplicaciones`
--
ALTER TABLE `aplicaciones`
  ADD CONSTRAINT `idTipoAplicacion` FOREIGN KEY (`id_tipo_aplicacion`) REFERENCES `tipo_aplicacion` (`id`);

--
-- Filtros para la tabla `asignaciones`
--
ALTER TABLE `asignaciones`
  ADD CONSTRAINT `Empleado` FOREIGN KEY (`id_empleado`) REFERENCES `empleados` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Equipo` FOREIGN KEY (`id_equipo`) REFERENCES `equipos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `historial_equipo`
--
ALTER TABLE `historial_equipo`
  ADD CONSTRAINT `Equipos` FOREIGN KEY (`id_equipo`) REFERENCES `equipos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `push_subscriptions`
--
ALTER TABLE `push_subscriptions`
  ADD CONSTRAINT `push_subscriptions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `ranchos`
--
ALTER TABLE `ranchos`
  ADD CONSTRAINT `Fk-empresa` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`);

--
-- Filtros para la tabla `recetas_productos`
--
ALTER TABLE `recetas_productos`
  ADD CONSTRAINT `recetas_productos_ibfk_1` FOREIGN KEY (`id_receta`) REFERENCES `recetas` (`id_receta`),
  ADD CONSTRAINT `recetas_productos_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Filtros para la tabla `solicitud_receta`
--
ALTER TABLE `solicitud_receta`
  ADD CONSTRAINT `solicitud_receta_ibfk_1` FOREIGN KEY (`id_solicitud`) REFERENCES `solicitudes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `solicitud_receta_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
