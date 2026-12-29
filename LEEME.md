# Zafiro · Finanzas privadas

App personal para registrar gastos, controlar tarjetas y ver tu ahorro. Hecha para iPhone.

- **Privada:** tus datos se guardan solo en tu iPhone. No hay cuentas, login ni servidor, y la app tiene bloqueado conectarse a otros sitios.
- **Gratis:** se publica en GitHub Pages. No usa Supabase, Vercel ni nada que cobre.
- **Funciona sin internet** una vez instalada.

**Dirección de la app:** https://valdezapps.github.io/zafiro/

---

## 1. Instalar en el iPhone

1. Abre la dirección de arriba en **Safari** (tiene que ser Safari).
2. Toca el botón **Compartir** (el cuadrado con la flecha hacia arriba).
3. Baja y toca **«Agregar a inicio»**.
4. Toca **Agregar**. Aparecerá el ícono de la gema azul **Zafiro** en tu pantalla de inicio.
5. Ábrela siempre desde ese ícono: se abre a pantalla completa, sin la barra de Safari.

> Importante: usa siempre el ícono de inicio. Los datos de la app instalada son distintos de los que veas si la abres dentro de Safari.

## 2. Qué cargar primero

En **Ajustes** (botón de arriba a la derecha):

1. **BCP y Efectivo:** cuánto tienes hoy.
2. **Cada tarjeta:** deuda total actual, límite, día de corte y día de pago (y el pago mínimo si lo tienes).
3. **Plin y Yape:** elige de qué cuenta sale el dinero. Si falta, Inicio te lo pregunta: con un toque queda listo.
4. **Parámetros:** tipo de cambio (para sumar lo que está en dólares) y tu ahorro mensual.
5. **Meta del departamento:** ya viene con S/ 15,500 de cuota inicial; puedes editarla en Planes.

## 3. Registrar un gasto

- Toca **+ Gasto** (botón azul grande).
- **Rápido:** escribe el monto, toca el botón de **Yape, Plin o tu tarjeta** y luego **Guardar**, que siempre está a la vista. Después de Yape y Plin salen las que más usas; las demás están en **Otra**.
- **Dictar:** toca el micrófono azul y habla: *«almuerzo 12 soles Yape»*. La primera vez, el iPhone pide permiso: elige **Permitir**. Al hacer una pausa, termina solo. Si tu iPhone no lo deja, toca el texto y usa el micrófono del teclado.
- La app llena monto, cuenta y descripción. **Revisa y corrige** antes de tocar **Guardar**: nada se guarda sin que lo confirmes.
- Si falta la cuenta o la categoría, queda como **«Por confirmar»**.
- Si fue **pagado por la empresa**, activa ese interruptor: va a una lista aparte y no cuenta en tu ahorro.
- Diners: si compras en soles y te cargan en dólares, anota también el monto en US$.
- **Pasar dinero entre tus cuentas** (por ejemplo, a tu ahorro de vivienda): toca **+ Gasto → Transferir**, o **Planes → Pasar dinero a esta cuenta**. No cuenta como gasto ni como ingreso.
- **Si tu empresa pone una parte de tu ahorro** (por ejemplo, US$ 700): en **Transferir**, escribe solo tu parte, elige la cuenta de ahorro y activa **Mi empresa pone otra parte**. Tu saldo baja solo por lo tuyo y el ahorro sube por las dos partes.
- **ISD de tus tarjetas de Ecuador:** en **Análisis** ves cuánto llevas del monto anual sin impuesto (US$ 5,188.26 para 2025–2027, sumando todas tus tarjetas) y cuánto pagarías si lo pasas. Tócalo para ver el detalle y sumar lo que compraste antes de usar la app.
- **Pago de tarjeta vencido:** si Inicio no ve tu pago, toca **Revisar** y luego **Registrar pago**. Si ya actualizaste la deuda con ese pago incluido, toca **Ya está en mi saldo**.

### Avisos de pago

**Inicio → Próximos pagos → Ver todos → Avisarme 2 días antes** agrega las fechas de pago de tus tarjetas al Calendario del iPhone, que avisa cada mes. Avisa aunque ya hayas pagado. Si cambia tu día de pago, vuelve a tocar el botón y borra el evento anterior del Calendario.

### Quitar una tarjeta o cuenta

**Ajustes → Cuentas y tarjetas**, toca la tarjeta y, al final, **Quitar esta tarjeta**. Desaparece de la app y sus gastos pasados se conservan. Si la necesitas otra vez, está al final de esa misma lista, en **Recuperar una que quitaste**.

### Dónde está cada cosa

- **Inicio:** lo que puedes usar, tu ahorro aparte, tus deudas, los próximos pagos y un resumen de tarjetas y del mes. Toca cada tarjeta para ver el detalle.
- **Análisis:** categorías, presupuestos, gastos hormiga, ISD, salud financiera y tu constancia.
- **Planes:** metas, proyección y todos los consejos.

## 4. Respaldo (hazlo cada semana)

1. **Ajustes → Exportar.**
2. En el menú del iPhone elige **«Guardar en Archivos» → iCloud Drive** (por ejemplo, una carpeta «Zafiro»).
3. Se guardan dos archivos: `.json` (para restaurar) y `.csv` (para abrir en Excel o Numbers).
4. Para restaurar: **Ajustes → Importar** y eliges el `.json`.

Si pasan más de 7 días sin exportar, la app muestra un aviso.

## 5. Probar con datos de ejemplo

**Ajustes → Datos de ejemplo → Cargar ejemplo.** Son datos ficticios (`ejemplo.json`).
Cuando termines, toca **Borrar ejemplo**: tus cuentas vuelven a como estaban.

---

## Para quien mantiene el código

- HTML, CSS y JavaScript puros. Sin frameworks ni build.
- Archivos: `index.html`, `app.js`, `styles.css`, `manifest.webmanifest`, `sw.js`, `icon-180.png`, `icon-512.png`, `ejemplo.json`.
- Datos en `localStorage` con la clave `zafiro.v1`. El repositorio contiene **solo código**: nunca subas un respaldo `.json` real.
- Al publicar cambios, sube el número de `CACHE` en `sw.js` (por ejemplo `zafiro-v2`) para que el iPhone descargue la nueva versión.
- Probar en la Mac: `python3 -m http.server 8080` dentro de la carpeta y abrir `http://localhost:8080`.
