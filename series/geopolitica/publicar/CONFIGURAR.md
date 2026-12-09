# Publicar en YouTube Shorts e Instagram Reels (100 % gratis)

El script `publicar.py` sube `final.mp4` con las APIs oficiales. Esta configuración se hace **una sola vez**.
Las claves se guardan en `credenciales/`, que está excluida de git: no se suben nunca a GitHub.

## 0. Instalar (en tu PC)
```
cd series\geopolitica\publicar
pip install -r requirements.txt
mkdir credenciales
copy ejemplo_env.txt credenciales\.env
```

## 1. YouTube (unos 10 minutos)
1. Entra en https://console.cloud.google.com con la cuenta de Google de tu canal y crea un proyecto (por ejemplo, "canal-geopolitica"). No pide tarjeta.
2. Ve a **APIs y servicios → Biblioteca**, busca **YouTube Data API v3** y pulsa **Habilitar**.
3. Ve a **APIs y servicios → Pantalla de consentimiento de OAuth**:
   - Tipo de usuario: **Externo**.
   - Rellena el nombre de la app y tu correo.
   - En **Usuarios de prueba**, añade tu propio correo de Google.
   - Después, en **Publicar app**, pásala a **En producción**. Así el permiso no caduca a los 7 días; para uso propio no hace falta verificación.
4. Ve a **Credenciales → Crear credenciales → ID de cliente de OAuth**, con tipo **App de escritorio**. Descarga el JSON y guárdalo como `credenciales\client_secret.json`.
5. Autoriza tu canal (se abre el navegador; acepta aunque diga "app no verificada"):
   ```
   python publicar.py --login-youtube
   ```
6. **Importante:** mientras Google no audite tu proyecto, los vídeos subidos por la API se quedan en **privado**. Para que salgan públicos solos, pide la auditoría gratuita: https://support.google.com/youtube/contact/yt_api_form (explica que es una herramienta interna para subir vídeos a tu propio canal). Mientras tanto, pásalos a público en YouTube Studio con un clic.

Límite gratis: 10.000 unidades al día. Cada subida gasta unas 1.600, así que caben unas 6 al día.

## 2. Instagram (unos 20 minutos)
Requisitos: una cuenta de Instagram **profesional** (de creador o de empresa) conectada a una **página de Facebook**. Desde Instagram: Configuración → Tipo de cuenta → Cambiar a cuenta profesional; luego, en el Centro de cuentas, vincúlala a una página de Facebook (puedes crear una solo para el canal).

1. Entra en https://developers.facebook.com, pulsa **Mis apps → Crear app** y elige el caso de uso para administrar contenido de Instagram (o el tipo **Empresa**). Es gratis.
2. Añade el producto **Instagram** a la app; con la opción *Facebook Login for Business* basta.
3. Abre el **Explorador de la API Graph** (https://developers.facebook.com/tools/explorer):
   - Arriba a la derecha, elige tu app.
   - En *Usuario o página*, elige **Obtener token de acceso de usuario**.
   - Marca estos permisos: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement` y `business_management`.
   - Pulsa **Generate Access Token** y acepta.
4. Busca el ID de tu cuenta de Instagram:
   - En el explorador, haz la consulta `me/accounts`, que te da el ID de tu página.
   - Luego consulta `<ID_PÁGINA>?fields=instagram_business_account`, que te da un número: ese es tu `IG_USER_ID`.
5. Convierte el token en uno de 60 días con el **Depurador de tokens** (https://developers.facebook.com/tools/debug/accesstoken): pega el token y pulsa **Ampliar token de acceso**.
6. Rellena `credenciales\.env`:
   - `IG_ACCESS_TOKEN`: el token largo del paso 5.
   - `IG_USER_ID`: el número del paso 4.
   - `META_APP_ID` y `META_APP_SECRET`: en Configuración de la app → Básica. Sirven para renovar el token.
7. Comprueba que todo funciona:
   ```
   python publicar.py ..\videos\<carpeta> --solo instagram --prueba
   ```

Como la app es tuya y publicas en tu propia cuenta, **no hace falta la revisión de Meta**: tú tienes rol de administrador en la app.
Límite: unas 50 publicaciones al día. El token dura 60 días; renuévalo antes con `python publicar.py --renovar-token-ig`.

Si al subir da un error de permisos con la subida directa, Meta puede estar exigiendo *Facebook Login for Business*. Revisa el paso 2.

## 3. Publicar cada vídeo
El agente deja en la carpeta del vídeo `final.mp4`, `portada.png` y `publicacion.json` (formato en `ejemplo_publicacion.json`). Entonces:
```
python publicar.py ..\videos\2026-12-10_tema --prueba    # revisa sin subir nada
python publicar.py ..\videos\2026-12-10_tema             # sube a YouTube e Instagram
```
El resultado (los enlaces) queda en `publicado.json`. Si una plataforma ya está publicada, no se repite salvo con `--forzar`.

**Recuerda:** en TikTok sigues subiendo a mano y activando la etiqueta de "contenido generado por IA". En YouTube, el script ya marca el vídeo como contenido sintético (`contiene_ia: true`).
