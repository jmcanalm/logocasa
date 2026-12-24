# Guía rápida de Git para LogoCasa

La regla de oro: **nadie trabaja en `main`**. Cada tarea va en su propia rama y entra en `main` mediante una pull request (PR) que revisa otra persona.

Parejas de revisión: **1 ↔ 4** y **2 ↔ 3**.

---

## Una sola vez: preparar tu ordenador

```bash
# 1. Tu nombre y el email de tu cuenta de GitHub (para que los commits salgan a tu nombre)
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email-de-github@ejemplo.com"

# 2. Descargar el proyecto
git clone https://github.com/jmcanalm/logocasa.git
cd logocasa

# 3. Instalar dependencias y arrancar
npm install
npm run dev
```

Antes, acepta la invitación al repositorio (te llega por email o en github.com/notifications).

---

## Cada vez que empiezas una tarea

```bash
# 1. Ponte al día con lo último de main
git checkout main
git pull

# 2. Crea una rama para la tarea (nombre corto, sin espacios ni tildes)
git checkout -b feat/audio-grabacion
```

Nombres de rama: `feat/...` para algo nuevo, `fix/...` para arreglar un fallo, `docs/...` para documentación.

En el tablero, mueve tu tarea a **In Progress**.

---

## Mientras trabajas

Guarda tu progreso con commits pequeños, cada vez que algo funcione:

```bash
git status                      # ver qué archivos has cambiado
git add .                       # preparar todos los cambios
git commit -m "Graba la voz del paciente con MediaRecorder"
```

Mensajes de commit: en presente, diciendo **qué hace** el cambio ("Añade…", "Corrige…", "Dibuja…"). Mejor muchos commits pequeños que uno enorme: cuentan como aportaciones.

Sube tu rama a GitHub (puedes hacerlo varias veces):

```bash
git push -u origin feat/audio-grabacion    # la primera vez
git push                                    # las siguientes
```

---

## Cuando la tarea está terminada: abrir la pull request

1. Ve al repositorio en GitHub. Saldrá un aviso amarillo con tu rama: pulsa **Compare & pull request**.
2. **Título:** qué hace (por ejemplo, "Grabación y reproducción de voz").
3. **Descripción:** una o dos frases y, al final, `Closes #12` (el número de la Issue). Así, al unirla, la tarea pasa sola a *Done*.
4. A la derecha, en **Reviewers**, pon a tu pareja de revisión.
5. **Create pull request**.
6. En el tablero, mueve la tarea a **Review**.

---

## Revisar la PR de tu pareja

1. Entra en la PR → pestaña **Files changed**.
2. Mira el código por encima: ¿se entiende?, ¿respeta los contratos de `src/contracts.js`?
3. Si puedes, pruébala en tu ordenador:
   ```bash
   git fetch
   git checkout feat/nombre-de-su-rama
   npm install
   npm run dev
   ```
4. **Review changes** → **Approve** (o **Request changes** con un comentario si algo falla).
5. Si está aprobada: **Merge pull request** → **Confirm merge** → **Delete branch**.

No hace falta ser experto para revisar: lo importante es que otra persona lo haya visto y probado.

---

## Después de que se una tu PR

```bash
git checkout main
git pull
git branch -d feat/audio-grabacion    # borrar tu rama local, ya no sirve
```

Y vuelta a empezar con la siguiente tarea.

---

## Problemas típicos

**"Your branch is behind" o tu PR dice que hay conflictos**
Alguien ha cambiado `main` mientras trabajabas. Trae esos cambios a tu rama:
```bash
git checkout main
git pull
git checkout feat/tu-rama
git merge main
```
Si hay conflicto, VS Code marca las líneas en el archivo: elige **Accept Current**, **Accept Incoming** o **Accept Both**, guarda, y luego:
```bash
git add .
git commit -m "Resuelve conflicto con main"
git push
```
Si no sabes qué versión elegir, pregunta a quien hizo el otro cambio.

**Has hecho cambios en `main` por error (sin commit todavía)**
```bash
git checkout -b feat/nombre-de-la-tarea    # te llevas los cambios a una rama nueva
```

**"Push rejected" al subir a main**
Es la protección de la rama funcionando. Crea una rama y abre una PR.

**No sé qué está pasando**
`git status` te dice en qué rama estás y qué has cambiado. Si sigues perdido, pregunta en el grupo antes de borrar nada.

---

## Si prefieres no usar la terminal

VS Code lo hace todo con botones:
- Abajo a la izquierda ves la rama actual: pulsa para **crear o cambiar de rama**.
- Icono de **Source Control** (barra izquierda): escribe el mensaje y pulsa **Commit**, luego **Sync Changes** para subir.
- Instala la extensión **GitHub Pull Requests** para crear y revisar PRs sin salir de VS Code.
