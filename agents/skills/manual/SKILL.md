---
name: manual
description: Invia una risposta o un file al Supernote come PDF da leggere e annotare a mano. Usala solo su richiesta esplicita ($manual, “manual su X”). Non proporla mai.
---

# Manual

Usala solo quando l'utente la chiede e non proporla mai, nemmeno a fine risposta.

## Invio

Invia un solo documento. Con `$manual` senza argomenti, salva in un file temporaneo l'ultima risposta sostanziale del thread, per intero e senza riscriverla. Con “manual su X” invia ciò che l'utente ha indicato. Per un file usa direttamente l'originale con `--verbatim`, che numera le righe e conserva anche il frontmatter.

Esegui il comando dalla cartella della skill.

```sh
uv run scripts/manual.py <file> [--title "Titolo"] [--verbatim] [--root <root>]
```

Il PDF A5 lascia spazio per scrivere e finisce in `Note/Review` senza sovrascrivere file. Con `--title` scegli un titolo breve e riconoscibile.

Per trovare Supernote lo script usa prima `--root`, poi `$SUPERNOTE_ROOT`, infine Google Drive. In caso di ambiguità chiedi il percorso.

Rispondi solo con il nome del PDF. Non chiedere una review, non aspettarla e non controllare la cartella.

## Dopo “pronto”

Vale solo nel thread in cui hai inviato il PDF. Verifica il percorso esatto dell'invio prima di leggerne i segni.

```sh
freehand marks "<pdf>" --out <cartella temporanea>
```

Se manca `freehand`, usa `npm exec --yes --ignore-scripts --package=@savdevarney/freehand@0.8.3 -- freehand marks "<pdf>" --out <dir>`. Se fallisce o non trova segni, leggi come immagini le pagine del PDF corrispondente esportato dal Supernote, di solito in `EXPORT/`.

Considera solo i segni nuovi rispetto alle letture precedenti in questo thread. Pagina per pagina, collega ogni segno al testo che tocca. Tratta le annotazioni come commenti e riporta cosa hai capito e cosa proponi. Per modifiche, commit o merge aspetta una richiesta esplicita dell'utente.
