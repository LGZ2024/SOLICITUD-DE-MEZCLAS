-- =============================================================
-- SCHEMA: mezclas
-- Generated: 2026-06-09
-- Total: 28 Tables + 9 Views = 37 objects
-- =============================================================

-- -------------------------------------------------------------
-- TABLES
-- -------------------------------------------------------------

CREATE TABLE `almacenes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `empresa` (`id_empresa`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `almacenes_usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_almacen` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `id_almacen` (`id_almacen`,`id_usuario`),
  KEY `fk-usuarios_almacen` (`id_usuario`),
  KEY `id_almacen_2` (`id_almacen`,`id_usuario`),
  KEY `idx_almacenes_usuarios_id_almacen` (`id_almacen`),
  CONSTRAINT `Fk-almacen-usuario` FOREIGN KEY (`id_almacen`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `fk-usuario-almacen` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `aplicaciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_tipo_aplicacion` int(11) NOT NULL,
  `aplicacion` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idTipoAplicacion` (`id_tipo_aplicacion`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `asignaciones` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_empleado` varchar(255) NOT NULL,
  `id_equipo` varchar(255) NOT NULL,
  `fecha_asignacion` datetime NOT NULL,
  `fecha_devolucion` datetime DEFAULT NULL,
  `ubicacion` varchar(255) NOT NULL,
  `responsiva` varchar(255) NOT NULL,
  `estado` varchar(255) DEFAULT 'asignado',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=208 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `centrocoste` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `centroCoste` varchar(50) NOT NULL,
  `CustomCentrocoste` varchar(50) NOT NULL,
  `cc` varchar(20) NOT NULL,
  `empresa` varchar(50) NOT NULL,
  `rancho` varchar(20) NOT NULL,
  `cultivo` varchar(20) NOT NULL,
  `variedad` varchar(100) NOT NULL,
  `porcentajes` varchar(50) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_centrocoste_rancho` (`rancho`)
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `departamentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `departamento` varchar(255) NOT NULL,
  `status` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `empleados` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `empleado_id` varchar(255) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `apellido_paterno` varchar(255) NOT NULL,
  `apellido_materno` varchar(255) NOT NULL,
  `departamento` varchar(255) NOT NULL,
  `puesto` varchar(255) DEFAULT NULL,
  `estado` varchar(255) DEFAULT 'disponible',
  PRIMARY KEY (`id`),
  UNIQUE KEY `empleado_id` (`empleado_id`)
) ENGINE=InnoDB AUTO_INCREMENT=229 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `empresas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `razon_social` varchar(200) NOT NULL,
  `nombre_comercial` varchar(200) NOT NULL,
  `rfc` varchar(13) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `equipos` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `equipo` varchar(255) NOT NULL,
  `marca` varchar(255) NOT NULL,
  `modelo` varchar(255) NOT NULL,
  `no_economico` varchar(255) NOT NULL,
  `ns` varchar(255) NOT NULL,
  `tag` varchar(255) NOT NULL,
  `url_factura` varchar(255) DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `empresa_pertenece` varchar(255) DEFAULT NULL,
  `centro_coste` varchar(255) DEFAULT NULL,
  `fecha_baja` datetime DEFAULT NULL,
  `documento_baja` varchar(255) DEFAULT NULL,
  `fecha_creacion` date NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'disponible',
  PRIMARY KEY (`id`),
  UNIQUE KEY `no_economico` (`no_economico`)
) ENGINE=InnoDB AUTO_INCREMENT=193 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `estadousuarios` (
  `idEstado` int(11) NOT NULL,
  `nombreEstado` varchar(20) NOT NULL,
  PRIMARY KEY (`idEstado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish2_ci;

CREATE TABLE `historial_equipo` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_equipo` int(11) NOT NULL,
  `estado` varchar(255) NOT NULL,
  `fecha_registro` datetime NOT NULL,
  `motivo` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=84 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `metodo_aplicacion` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `metodo` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `presentacion` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `presentacion` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `productos` (
  `id_producto` int(11) NOT NULL AUTO_INCREMENT,
  `id_sap` varchar(15) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `descripcion` text NOT NULL,
  `unidad_medida` varchar(50) NOT NULL COMMENT 'Unidad de medida del producto (ej. kg, litro, unidad)',
  PRIMARY KEY (`id_producto`),
  KEY `idx_productos_id` (`id_producto`)
) ENGINE=InnoDB AUTO_INCREMENT=2149 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `push_subscriptions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `endpoint` text NOT NULL,
  `p256dh` varchar(255) NOT NULL,
  `auth` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=156 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `ranchos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_empresa` int(11) NOT NULL,
  `rancho` varchar(200) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `id_rancho` (`id_empresa`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `recetas` (
  `id_receta` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `presentacion` int(11) NOT NULL COMMENT 'precentacion de receta ejemplo 50L',
  `unidad_medida` varchar(20) NOT NULL,
  PRIMARY KEY (`id_receta`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `recetas_productos` (
  `id_receta` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `unidad_medida` varchar(20) NOT NULL,
  PRIMARY KEY (`id_receta`,`id_producto`),
  KEY `id_producto` (`id_producto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `status` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `solicitantes_almacenes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` int(11) NOT NULL,
  `id_almacen` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `solicitantes_almacenes_id_usuario_id_almacen_unique` (`id_usuario`,`id_almacen`),
  UNIQUE KEY `solicitantes_almacenes_id_usuario_id_almacen` (`id_usuario`,`id_almacen`),
  KEY `id_almacen` (`id_almacen`),
  KEY `idx_solicitantes_almacenes_id_usuario` (`id_usuario`),
  CONSTRAINT `fk-almacen-solicitantes` FOREIGN KEY (`id_almacen`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `fk-usuarios-almacenes` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `solicitudes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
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
  `idUsuarioValida` int(11) DEFAULT NULL,
  `fechaAplicacion` varchar(30) NOT NULL,
  `idTipoAplicacion` int(11) NOT NULL,
  `idAplicacion` int(11) NOT NULL,
  `convencional` tinyint(1) NOT NULL DEFAULT 1,
  `intervalo` varchar(50) DEFAULT '0',
  `fechaProgramadaValidacion` datetime DEFAULT NULL,
  `idAlmacen` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idAlmacen` (`idAlmacen`),
  KEY `idx_solicitudes_status` (`status`),
  KEY `idx_solicitudes_empresa` (`empresa`),
  KEY `idx_solicitudes_idUsuarioSolicita` (`idUsuarioSolicita`),
  KEY `idx_solicitudes_ranchoDestino` (`ranchoDestino`),
  KEY `idx_solicitudes_empresa_status` (`empresa`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=6511 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `solicitud_receta` (
  `id_receta` int(11) NOT NULL AUTO_INCREMENT,
  `id_solicitud` int(11) NOT NULL,
  `id_producto` int(11) DEFAULT NULL,
  `unidad_medida` varchar(10) NOT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `status` tinyint(1) NOT NULL,
  PRIMARY KEY (`id_receta`),
  KEY `id_solicitud` (`id_solicitud`,`id_producto`),
  KEY `id_producto` (`id_producto`),
  KEY `idx_solicitud_receta_id_solicitud` (`id_solicitud`)
) ENGINE=InnoDB AUTO_INCREMENT=15529 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `temporada` (
  `id` int(11) NOT NULL,
  `temporada` varchar(20) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `tipo_aplicacion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `token_blacklist` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `token_hash` varchar(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario` varchar(255) NOT NULL,
  `email` varchar(100) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `password` varchar(250) NOT NULL,
  `rol` varchar(255) NOT NULL,
  `empresa` varchar(50) NOT NULL,
  `ranchos` varchar(100) NOT NULL,
  `variedad` varchar(50) DEFAULT NULL,
  `failed_attempts` int(11) DEFAULT 0,
  `lockout_until` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

CREATE TABLE `usuarios_permisos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` int(11) NOT NULL,
  `id_rancho` int(11) NOT NULL,
  `cultivo` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_usuario_rancho_cultivo` (`id_usuario`,`id_rancho`,`cultivo`),
  UNIQUE KEY `usuarios_permisos_id_usuario_id_rancho_cultivo` (`id_usuario`,`id_rancho`,`cultivo`)
) ENGINE=InnoDB AUTO_INCREMENT=112 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `usuarios_ranchos` (
  `id` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_rancho` int(11) NOT NULL,
  UNIQUE KEY `usuarios_ranchos_id_usuario_id_rancho` (`id_usuario`,`id_rancho`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish2_ci;

-- -------------------------------------------------------------
-- VIEWS
-- -------------------------------------------------------------

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`activosbaja` AS
SELECT `mezclas`.`equipos`.`id` AS `id`, `mezclas`.`equipos`.`no_economico` AS `no_economico`, `mezclas`.`equipos`.`equipo` AS `equipo`, `mezclas`.`equipos`.`marca` AS `marca`, `mezclas`.`equipos`.`modelo` AS `modelo`, `mezclas`.`equipos`.`ns` AS `ns`, `mezclas`.`equipos`.`tag` AS `tag`, `mezclas`.`equipos`.`url_factura` AS `url_factura`, `mezclas`.`equipos`.`foto` AS `foto`, `mezclas`.`equipos`.`empresa_pertenece` AS `empresa_pertenece`, `mezclas`.`equipos`.`centro_coste` AS `centro_coste`, date_format(`mezclas`.`equipos`.`fecha_baja`, '%Y-%m-%d') AS `fecha_baja`, `mezclas`.`equipos`.`documento_baja` AS `documento_baja`, replace(trim(both '\\0' from `mezclas`.`equipos`.`status`), '\\0', '') AS `status` FROM `mezclas`.`equipos` WHERE `mezclas`.`equipos`.`status` = 'baja';

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`activos_fijos` AS
SELECT `e`.`id` AS `id`, `e`.`equipo` AS `equipo`, `e`.`marca` AS `marca`, `e`.`modelo` AS `modelo`, `e`.`no_economico` AS `no_economico`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`url_factura` AS `url_factura`, `e`.`foto` AS `foto`, `e`.`empresa_pertenece` AS `empresa_pertenece`, `e`.`centro_coste` AS `centro_coste`, `e`.`documento_baja` AS `documento_baja`, `e`.`status` AS `status`, date_format(`a`.`fecha_asignacion`, '%Y-%m-%d') AS `fecha_asignacion`, date_format(`a`.`fecha_devolucion`, '%Y-%m-%d') AS `fecha_devolucion`, `a`.`responsiva` AS `responsiva`, `a`.`ubicacion` AS `ubicacion`, `em`.`empleado_id` AS `empleado_id`, concat_ws(' ', `em`.`nombre`, `em`.`apellido_paterno`, `em`.`apellido_materno`) AS `nombre`, `em`.`departamento` AS `departamento`, `h`.`motivo` AS `motivo`, `em`.`id` AS `id_empleado`, date_format(`h`.`fecha_registro`, '%Y-%m-%d') AS `fecha_registro` FROM (((`mezclas`.`equipos` `e` LEFT JOIN `mezclas`.`asignaciones` `a` ON (`e`.`id` = `a`.`id_equipo` AND `a`.`fecha_devolucion` IS NULL)) LEFT JOIN `mezclas`.`empleados` `em` ON (`a`.`id_empleado` = `em`.`id`)) LEFT JOIN `mezclas`.`historial_equipo` `h` ON (`h`.`id_equipo` = `e`.`id` AND `h`.`id` = (SELECT MAX(`h2`.`id`) FROM `mezclas`.`historial_equipo` `h2` WHERE `h2`.`id_equipo` = `e`.`id`)));

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`aignacionesactivo` AS
SELECT `d`.`id` AS `asignacion_id`, `d`.`responsiva` AS `responsiva`, `d`.`ubicacion` AS `ubicacion`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`modelo` AS `modelo`, `e`.`marca` AS `marca`, `e`.`equipo` AS `equipo`, `u`.`empleado_id` AS `empleado_id`, `u`.`nombre` AS `nombre`, `u`.`apellido_paterno` AS `apellido_paterno`, `u`.`apellido_materno` AS `apellido_materno`, `e`.`id` AS `equipo_id`, `u`.`id` AS `usuario_id`, `e`.`status` AS `status` FROM ((`mezclas`.`asignaciones` `d` LEFT JOIN `mezclas`.`equipos` `e` ON (`d`.`id_equipo` = `e`.`id`)) LEFT JOIN `mezclas`.`empleados` `u` ON (`d`.`id_empleado` = `u`.`id`)) WHERE `d`.`estado` = 'asignado' OR `d`.`estado` = 'reparacion' OR `d`.`estado` = 'mantenimiento';

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`historial_asigancion` AS
SELECT `d`.`id` AS `asignacion_id`, date_format(`d`.`fecha_asignacion`, '%Y-%m-%d') AS `fecha_asignacion`, date_format(`d`.`fecha_devolucion`, '%Y-%m-%d') AS `fecha_devolucion`, `d`.`responsiva` AS `responsiva`, `d`.`ubicacion` AS `ubicacion`, `e`.`tag` AS `tag`, `e`.`ns` AS `ns`, `e`.`modelo` AS `modelo`, `e`.`marca` AS `marca`, `e`.`equipo` AS `equipo`, `u`.`nombre` AS `nombre`, `e`.`id` AS `equipo_id`, `u`.`id` AS `usuario_id`, `d`.`estado` AS `estado`, `e`.`no_economico` AS `no_economico`, `u`.`empleado_id` AS `empleado_id` FROM ((`mezclas`.`asignaciones` `d` LEFT JOIN `mezclas`.`equipos` `e` ON (`d`.`id_equipo` = `e`.`id`)) LEFT JOIN `mezclas`.`empleados` `u` ON (`d`.`id_empleado` = `u`.`id`)) WHERE `d`.`estado` = 'recepcion' OR `d`.`estado` = 'cambio' OR `d`.`estado` = 'asignado';

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`historial_equipo_vista` AS
SELECT `d`.`estado` AS `estado`, `d`.`fecha_registro` AS `fecha_registro`, `d`.`motivo` AS `motivo`, `e`.`ns` AS `ns`, `e`.`tag` AS `tag`, `e`.`modelo` AS `modelo`, `e`.`marca` AS `marca`, `e`.`equipo` AS `equipo`, `e`.`no_economico` AS `no_economico` FROM (`mezclas`.`historial_equipo` `d` LEFT JOIN `mezclas`.`equipos` `e` ON (`d`.`id_equipo` = `e`.`id`));

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`productos_solicitud_completa` AS
SELECT `s`.`id` AS `id_solicitud`, `u`.`nombre` AS `Solicitante`, `s`.`empresa` AS `empresa`, `s`.`fechaSolicitud` AS `fechaSolicitud`, `s`.`fechaEntrega` AS `fechaEntrega`, `s`.`ranchoDestino` AS `ranchoDestino`, `c`.`centroCoste` AS `centroCoste`, `s`.`temporada` AS `temporada`, `p`.`id_sap` AS `id_sap`, `p`.`nombre` AS `nombreProducto`, `sr`.`cantidad` AS `cantidad`, `sr`.`unidad_medida` AS `unidad_medida` FROM ((((`mezclas`.`solicitudes` `s` JOIN `mezclas`.`solicitud_receta` `sr` ON (`s`.`id` = `sr`.`id_solicitud`)) JOIN `mezclas`.`usuarios` `u` ON (`s`.`idUsuarioSolicita` = `u`.`id`)) JOIN `mezclas`.`centrocoste` `c` ON (`s`.`idCentroCoste` = `c`.`id`)) JOIN `mezclas`.`productos` `p` ON (`sr`.`id_producto` = `p`.`id_producto`)) WHERE `s`.`status` = 'Completada';

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`solicitudes_completadas` AS
SELECT `s`.`id` AS `id_solicitud`, `s`.`idUsuarioSolicita` AS `idUsuarioSolicita`, `us`.`nombre` AS `usuario`, `s`.`empresa` AS `empresa`, `s`.`ranchoDestino` AS `rancho`, `s`.`temporada` AS `temporada`, CASE WHEN `s`.`folio` = 'algo' THEN `s`.`folio` ELSE `s`.`folio` END AS `Name_exp_7` FROM (((`mezclas`.`solicitudes` `s` JOIN `mezclas`.`solicitud_receta` `sr` ON (`s`.`id` = `sr`.`id_solicitud`)) JOIN `mezclas`.`usuarios` `us` ON (`s`.`idUsuarioSolicita` = `us`.`id`)) JOIN `mezclas`.`centrocoste` `cc` ON (`s`.`idCentroCoste` = `cc`.`id`)) WHERE `s`.`status` = 'Completada' GROUP BY `sr`.`id_solicitud`;

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`total_precio_cantidad_solicitud` AS
SELECT `s`.`id` AS `id_solicitud`, `s`.`idUsuarioSolicita` AS `idUsuarioSolicita`, `us`.`nombre` AS `usuario`, `s`.`empresa` AS `empresa`, `s`.`ranchoDestino` AS `rancho`, `s`.`temporada` AS `temporada`, `s`.`folio` AS `folio`, `s`.`idCentroCoste` AS `idCentroCoste`, `cc`.`centroCoste` AS `centroCoste`, `s`.`variedad` AS `variedad`, `s`.`fechaSolicitud` AS `fechaSolicitud`, `s`.`fechaEntrega` AS `fechaEntrega`, `s`.`descripcion` AS `descripcion`, `s`.`convencional` AS `convencional` FROM (((`mezclas`.`solicitudes` `s` JOIN `mezclas`.`solicitud_receta` `sr` ON (`s`.`id` = `sr`.`id_solicitud`)) JOIN `mezclas`.`usuarios` `us` ON (`s`.`idUsuarioSolicita` = `us`.`id`)) JOIN `mezclas`.`centrocoste` `cc` ON (`s`.`idCentroCoste` = `cc`.`id`)) WHERE `s`.`status` = 'Completada' GROUP BY `sr`.`id_solicitud`;

CREATE OR REPLACE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `mezclas`.`vista_fertilizantes_normalizadas` AS
SELECT `s`.`id` AS `id`, `s`.`idCentroCoste` AS `idCentroCoste`, `c`.`cc` AS `centroCoste`, `s`.`descripcion` AS `descripcion`, `s`.`empresa` AS `empresa`, `s`.`fechaSolicitud` AS `fechaSolicitud`, `s`.`idUsuarioSolicita` AS `idUsuarioSolicita`, `u`.`nombre` AS `nombre`, `s`.`idUsuarioMezcla` AS `idUsuarioMezcla`, `s`.`imagenEntrega` AS `imagenEntrega`, `s`.`metodoAplicacion` AS `metodoAplicacion`, `s`.`notaMezcla` AS `notaMezcla`, `s`.`ranchoDestino` AS `ranchoDestino`, `s`.`status` AS `status`, `s`.`temporada` AS `temporada`, `s`.`variedad` AS `variedad`, `s`.`fechaEntrega` AS `fechaEntrega`, `s`.`porcentajes` AS `porcentajes`, `s`.`respuestaSolicitud` AS `respuestaSolicitud`, `s`.`respuestaMezclador` AS `respuestaMezclador`, `s`.`motivoCancelacion` AS `motivoCancelacion`, `s`.`idUsuarioValida` AS `idUsuarioValida`, `ta`.`nombre` AS `TipoAplicacion`, `a`.`aplicacion` AS `aplicacion`, `s`.`convencional` AS `convencional` FROM ((((`mezclas`.`solicitudes` `s` JOIN `mezclas`.`centrocoste` `c` ON (`s`.`idCentroCoste` = `c`.`id`)) JOIN `mezclas`.`usuarios` `u` ON (`s`.`idUsuarioSolicita` = `u`.`id`)) JOIN `mezclas`.`tipo_aplicacion` `ta` ON (`s`.`idTipoAplicacion` = `ta`.`id`)) JOIN `mezclas`.`aplicaciones` `a` ON (`a`.`id_tipo_aplicacion` = `ta`.`id`)) WHERE `s`.`status` <> 'Confirmacion' AND `s`.`status` <> 'Validacion' AND `s`.`variedad` <> 'NSC' AND `s`.`folio` = '' AND `s`.`presentacion` = '' AND `s`.`cantidad` = '' ORDER BY `s`.`id` DESC;
