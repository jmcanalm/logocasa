# Guía rápida de Git para LogoCasa

**Reparto:** Juan Marcos (1 · App e integración) · Hortense (2 · Audio) · Mario (3 · Gráficos) · Miriam (4 · Comunicación)

Las reglas:
1. **Nadie trabaja en `main`.** Cada tarea va en su propia rama.
2. Cada rama entra en `main` con una **pull request (PR)** que une **uno mismo**, sin esperar revisión.
3. **Unid a menudo** (cada 2 o 3 días): ramas pequeñas dan menos conflictos.
4. **No toquéis `src/contracts.js` ni archivos de otra persona** sin avisar antes en el grupo.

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

En el tablero, mueve tu tarea a **In Progress** y apúntate su número (por ejemplo, `#7`).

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

## Cuando la tarea está terminada: PR y merge

1. Comprueba que la app arranca sin errores: `npm run dev`.
2. Ve al repositorio en GitHub. Saldrá un aviso amarillo con tu rama: pulsa **Compare & pull request**.
3. **Título:** qué hace (por ejemplo, "Grabación y reproducción de voz").
4. **Descripción:** una o dos frases y, al final, **`Closes #7`** (el número de tu tarea). Así la tarea pasa sola a *Done* al hacer el merge.
5. ⚠️ **No elijas nada en "Projects"** en la barra lateral: la tarea ya se enlaza con el `Closes`. Si lo eliges, la PR aparece duplicada en el tablero.
6. **Create pull request** → **Merge pull request** → **Confirm merge** → **Delete branch**.
7. Avisa en el grupo: "He unido X, haced `git pull`".

---

## Después de cada merge (tuyo o de otro)

```bash
git checkout main
git pull
git branch -d feat/audio-grabacion    # borrar tu rama local si era la tuya
```

Así tienes lo último de todos antes de empezar la siguiente tarea.

Juan Marcos, como integrador, después de cada merge de los demás comprueba con `npm run dev` que la app sigue arrancando y avisa si algo se ha roto.

---

## Problemas típicos

**Tu PR dice que hay conflictos ("This branch has conflicts")**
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

**La tarea no ha pasado a Done**
Seguramente faltaba `Closes #N` en la descripción. Muévela a mano en el tablero.

**No sé qué está pasando**
`git status` te dice en qué rama estás y qué has cambiado. Si sigues perdido, pregunta en el grupo antes de borrar nada.

---

## Si prefieres no usar la terminal

VS Code lo hace todo con botones:
- Abajo a la izquierda ves la rama actual: pulsa para **crear o cambiar de rama**.
- Icono de **Source Control** (barra izquierda): escribe el mensaje y pulsa **Commit**, luego **Sync Changes** para subir.
- La PR la abres y unes desde la web de GitHub, igual que arriba.
