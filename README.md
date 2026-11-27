\# Museo Virtual Maya



Museo virtual interactivo dedicado a la difusión, exploración y aprendizaje de la cultura maya mediante tecnologías web, experiencias tridimensionales y comercio electrónico simulado.



\## Información académica



| Concepto | Información |

|---|---|

| Universidad | Universidad Politécnica de Quintana Roo |

| Carrera | Ingeniería en Software |

| Proyecto | Proyecto Integrador de Regularización |

| Estudiante | Jorge Eduardo Novelo Catzin |

| Matrícula | 202300157 |

| Año | 2026 |



\## 1. Descripción del proyecto



El Museo Virtual Maya es una plataforma web educativa y cultural que permite explorar piezas arqueológicas, recorrer una sala virtual tridimensional, participar en actividades interactivas, escuchar audioguías y consultar una tienda de réplicas.



El sistema utiliza una arquitectura cliente-servidor desplegada en dos máquinas virtuales Ubuntu Server, separando los servicios de aplicación y almacenamiento de datos.



\## 2. Objetivo general



Desarrollar una plataforma digital interactiva que contribuya a la difusión del patrimonio cultural maya mediante tecnologías multimedia, desarrollo web, diseño de interfaces, virtualización de servidores y comercio electrónico simulado.



\## 3. Funcionalidades



\### Colección arqueológica



\- Catálogo dinámico conectado a MySQL.

\- Máscara maya, estela maya y vasija ceremonial.

\- Información histórica y cultural.

\- Filtrado por categorías.

\- Visor interactivo de modelos tridimensionales.

\- Audioguías.



\### Sala virtual 3D



\- Entorno tridimensional desarrollado con A-Frame.

\- Navegación interactiva.

\- Recorrido guiado por tres piezas.

\- Paneles de información cultural.

\- Modo de pantalla completa.

\- Controles adaptados a dispositivos táctiles.



\### Experiencias interactivas



\- Descifra los jeroglíficos.

\- Calendario maya.

\- Explora el mundo maya.

\- Cuestionario maya.



\### Realidad aumentada



\- Selección de piezas arqueológicas.

\- Visualización de modelos GLB.

\- Rotación y acercamiento.

\- Configuración de modos de realidad aumentada mediante model-viewer.



\### Tienda de réplicas



\- Catálogo de productos.

\- Carrito de compras.

\- Modificación de cantidades.

\- Cálculo automático de importes.

\- Pagos simulados aprobados y rechazados.

\- Registro de pedidos en MySQL.



\### Panel administrativo



\- Autenticación de administrador.

\- Protección de rutas mediante JWT.

\- Indicadores administrativos.

\- Consulta de pedidos.

\- Visualización del detalle de pedidos.



\### Kiosco virtual



\- Interfaz interactiva de consulta cultural.

\- Acceso a historia, colección y audioguías.

\- Navegación entre contenidos educativos.



\## 4. Tecnologías utilizadas



| Categoría | Tecnologías |

|---|---|

| Frontend | React, Vite, JavaScript, HTML5 y CSS3 |

| Backend | Node.js y Express |

| Base de datos | MySQL |

| Modelos tridimensionales | Three.js, GLB y glTF |

| Realidad virtual | A-Frame |

| Realidad aumentada | Google model-viewer |

| Mapas interactivos | Leaflet y React Leaflet |

| Multimedia | FFmpeg |

| Diseño de interfaces | Figma |

| Sistema operativo | Ubuntu Server 24.04.5 LTS |

| Virtualización | Oracle VirtualBox |

| Servidor web | Nginx |

| Servicios de red | OpenSSH y BIND9 |

| Seguridad | UFW, JWT y variables de entorno |

| Control de versiones | Git y GitHub |

| Gestión del proyecto | Scrum y GitHub Projects |



\## 5. Arquitectura del sistema



El proyecto implementa una arquitectura de tres capas:



\*\*Capa de presentación:\*\* interfaz desarrollada con React.



\*\*Capa de aplicación:\*\* API REST desarrollada con Node.js y Express.



\*\*Capa de datos:\*\* almacenamiento relacional mediante MySQL.



Flujo de comunicación:



Navegador → Nginx → Express → MySQL



Nginx proporciona acceso al frontend y actúa como proxy inverso para las solicitudes de la API.



\## 6. Infraestructura virtualizada



| Característica | MuseoWeb | MuseoDB |

|---|---|---|

| Sistema operativo | Ubuntu Server | Ubuntu Server |

| Dirección IP privada | 192.168.50.10 | 192.168.50.20 |

| Memoria RAM | 2048 MB | 3023 MB |

| Procesadores virtuales | 1 | 2 |

| Almacenamiento | 25 GB | 25 GB |

| Función | Aplicación web | Base de datos |



Ambos servidores utilizan un adaptador NAT y una red interna denominada museo-interna.



\## 7. Servicios implementados



| Servicio | Puerto | Función |

|---|---|---|

| SSH | 22 | Administración remota |

| Nginx | 80 | Publicación del museo |

| Express | 3000 | API REST local |

| MySQL | 3306 | Almacenamiento de información |

| BIND9 | 53 | Resolución de nombres locales |

| Cron | No aplica | Automatización de respaldos |



MySQL se encuentra restringido al servidor de aplicación mediante reglas de firewall.



\## 8. Estructura del proyecto



\- frontend/ — Aplicación web, componentes y recursos visuales.

\- backend/ — API REST, autenticación y conexión con MySQL.

\- database/ — Esquema de base de datos.

\- infraestructura/ — Recursos de configuración de servidores.

\- multimedia/ — Recursos y scripts de procesamiento multimedia.

\- documentacion/ — Documentación académica y técnica.

\- .gitignore — Exclusión de dependencias, credenciales y archivos locales.

\- README.md — Descripción general del proyecto.



La estructura corresponde al proyecto local. Algunas carpetas y documentos pueden no encontrarse versionados en GitHub.



\## 9. Instalación y configuración



\### Requisitos



\- Git.

\- Node.js y npm.

\- MySQL Server.

\- Oracle VirtualBox.

\- Ubuntu Server.

\- Nginx.

\- Navegador web compatible.

\- FFmpeg para procesamiento multimedia.



\### Obtener el repositorio



El repositorio es privado y requiere autorización de acceso.



`git clone https://github.com/rgdghfthf/MuseoVirtualMaya.git`



`cd MuseoVirtualMaya`



\### Configuración de la base de datos



Crear la base de datos museo\_virtual\_maya e importar el esquema SQL disponible en database/, después de revisar su contenido.



Configurar un usuario de aplicación con los permisos necesarios y acceso restringido al servidor MuseoWeb.



\### Configuración del backend



`cd backend`



`npm ci`



Crear un archivo .env local con las variables requeridas por el código fuente para la conexión con MySQL y la autenticación administrativa.



Las credenciales y los secretos no deben publicarse en GitHub.



Para iniciar el entorno de desarrollo:



`npm run dev`



\### Configuración del frontend



Desde la raíz del proyecto:



`cd frontend`



`npm ci`



`npm run dev`



Para generar la compilación de producción:



`npm run build`



La carpeta dist contiene los archivos compilados para su publicación mediante Nginx.



Consultar el manual técnico para la configuración detallada de los servidores, la base de datos, las variables de entorno y el despliegue.



\## 10. Acceso al sistema



| Entorno | Dirección |

|---|---|

| Desarrollo frontend | http://localhost:5173 |

| Museo publicado localmente | http://127.0.0.1:8080 |

| API publicada localmente | http://127.0.0.1:8080/api/piezas |

| Panel administrativo | http://127.0.0.1:8080/admin |



Para acceder al entorno virtualizado deben encontrarse encendidos MuseoWeb y MuseoDB, con sus servicios correspondientes activos.



Estas direcciones son locales y no representan un sitio público en Internet.



\## 11. API REST



| Método | Ruta | Descripción |

|---|---|---|

| GET | / | Estado de la API Express |

| GET | /api/piezas | Consulta de piezas arqueológicas |

| POST | /api/pedidos | Registro de pedidos simulados |



Las funciones administrativas se encuentran bajo /api/admin y utilizan autenticación.



\## 12. Base de datos



La base de datos museo\_virtual\_maya almacena información cultural y comercial.



Entre sus tablas se encuentran:



\- categorias.

\- piezas.

\- pedidos.

\- detalle\_pedidos.



El backend utiliza consultas parametrizadas, validación de cantidades y cálculo de precios en el servidor.



\## 13. Seguridad y mantenimiento



\- Firewall UFW en ambos servidores.

\- Restricción del acceso a MySQL.

\- Autenticación administrativa mediante JWT.

\- Variables de entorno para credenciales.

\- Validación de datos en el backend.

\- Servicio systemd para la ejecución del backend.

\- Respaldos comprimidos de MySQL.

\- Verificación de integridad mediante SHA256.

\- Restauración de prueba de la base de datos.

\- Programación de respaldos mediante Cron.



La configuración de respaldos fue comprobada, aunque no se acredita la ejecución diaria ininterrumpida.



\## 14. Metodología Scrum



La gestión del proyecto se encuentra organizada en GitHub Projects mediante un Product Backlog de 40 historias y cuatro sprints.



| Sprint | Objetivo |

|---|---|

| Sprint 1 | Planeación y primer incremento |

| Sprint 2 | Construcción |

| Sprint 3 | Integración |

| Sprint 4 | Cierre y documentación |



El tablero utiliza los estados Por hacer, En proceso y Terminado.



La documentación Scrum fue reconstruida retrospectivamente a partir del trabajo realizado. Las estimaciones y gráficas de referencia no representan mediciones diarias históricas.



Tablero del proyecto:



https://github.com/users/rgdghfthf/projects/1



\## 15. Pruebas y resultados



El informe de pruebas consolida 22 casos de evaluación.



| Resultado | Cantidad |

|---|---:|

| Conforme | 17 |

| Parcial | 4 |

| No evaluado | 1 |

| Total | 22 |



En una sesión de usabilidad con un participante se obtuvieron los siguientes resultados:



\- 8 de 8 tareas completadas.

\- 6 tareas realizadas sin ayuda.

\- 75 % de autonomía.

\- Valoración de satisfacción de 4 sobre 5.



Los resultados corresponden a las pruebas documentadas y no constituyen una certificación de seguridad, rendimiento o accesibilidad.



\## 16. Documentación



El proyecto cuenta con documentación complementaria sobre:



\- Multimedia y Diseño Digital.

\- Mercadotecnia digital y comercio electrónico.

\- Diseño de Interfaces.

\- Investigación centrada en el usuario.

\- Wireframes y mockups.

\- Sistemas Operativos.

\- Infraestructura virtualizada.

\- Gestión Scrum.

\- Pruebas y resultados.

\- Manual técnico.

\- Manual de usuario.



\## 17. Diseño de interfaces



Las interfaces fueron documentadas mediante representaciones gráficas, flujos de navegación, wireframes, mockups y una guía de estilo visual inspirada en la cultura maya.



Proyecto de Figma:



https://www.figma.com/design/QjBSt8o1ETq3Sar0EUdJ3C



\## 18. Alcance y consideraciones



\- El museo se encuentra desplegado en infraestructura virtualizada local.

\- Los pagos son exclusivamente simulados.

\- No se realizan cargos bancarios ni envíos comerciales reales.

\- Los modelos tridimensionales integrados proceden de fuentes externas.

\- La visualización 3D fue comprobada; la realidad aumentada mediante cámara física no cuenta con validación completa.

\- El kiosco corresponde a un prototipo virtual.



\## 19. Créditos y derechos de uso



Proyecto desarrollado con fines académicos y educativos.



Los modelos tridimensionales, imágenes y demás recursos de terceros conservan los derechos y condiciones de sus respectivos autores. Su reutilización y distribución deben respetar las licencias originales.



El repositorio no establece una licencia general de redistribución.



\## 20. Autor



\*\*Jorge Eduardo Novelo Catzin\*\*



Ingeniería en Software.



Universidad Politécnica de Quintana Roo.



Proyecto Integrador de Regularización — 2026.



\---



\*\*Museo Virtual Maya — Tecnología, educación y patrimonio cultural.\*\*

