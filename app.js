document.addEventListener('DOMContentLoaded', () => {
    // State
    let loadedNotesText = "";

    // DOM Elements
    const elements = {
        // Configuration
        geminiKey: document.getElementById('gemini-key'),
        geminiModel: document.getElementById('gemini-model'),
        toggleSidebar: document.getElementById('toggle-sidebar'),
        sidebar: document.getElementById('sidebar'),
        
        // Input Selectors
        btnSelectUrl: document.getElementById('btn-select-url'),
        btnSelectPaste: document.getElementById('btn-select-paste'),
        btnSelectFile: document.getElementById('btn-select-file'),
        
        // Input Panels
        panelUrl: document.getElementById('panel-url'),
        panelPaste: document.getElementById('panel-paste'),
        panelFile: document.getElementById('panel-file'),
        
        // Input Fields
        docUrl: document.getElementById('doc-url'),
        btnImportUrl: document.getElementById('btn-import-url'),
        importSpinner: document.getElementById('import-spinner'),
        notesPaste: document.getElementById('notes-paste'),
        fileInput: document.getElementById('file-input'),
        dropZone: document.getElementById('drop-zone'),
        
        // Status Indicators
        urlStatus: document.getElementById('url-status'),
        pasteStatus: document.getElementById('paste-status'),
        fileStatus: document.getElementById('file-status'),
        contentIndicator: document.getElementById('content-indicator'),
        indicatorText: document.getElementById('indicator-text'),
        btnClearContent: document.getElementById('btn-clear-content'),
        
        // Task Tab Navigation
        tabButtons: document.querySelectorAll('.tab-btn'),
        taskPanels: document.querySelectorAll('.task-panel'),
        
        // Task 1: Summary Elements
        btnGenerateSummary: document.getElementById('btn-generate-summary'),
        summarySpinner: document.getElementById('summary-spinner'),
        placeholderSummary: document.getElementById('placeholder-summary'),
        displaySummary: document.getElementById('display-summary'),
        btnCopySummary: document.getElementById('btn-copy-summary'),
        btnPrintSummary: document.getElementById('btn-print-summary'),
        
        // Task 2: Interventions Elements
        btnGenerateInterventions: document.getElementById('btn-generate-interventions'),
        interventionsSpinner: document.getElementById('interventions-spinner'),
        placeholderInterventions: document.getElementById('placeholder-interventions'),
        displayInterventions: document.getElementById('display-interventions'),
        btnCopyInterventions: document.getElementById('btn-copy-interventions'),
        btnPrintInterventions: document.getElementById('btn-print-interventions'),
        
        // Task 3: Diploma Elements
        clientName: document.getElementById('client-name'),
        problemName: document.getElementById('problem-name'),
        achievementOverride: document.getElementById('achievement-override'),
        compAchievement1: document.getElementById('comp-achievement-1'),
        compAchievement2: document.getElementById('comp-achievement-2'),
        compAchievement3: document.getElementById('comp-achievement-3'),
        btnGenerateDiploma: document.getElementById('btn-generate-diploma'),
        diplomaSpinner: document.getElementById('diploma-spinner'),
        placeholderDiploma: document.getElementById('placeholder-diploma'),
        diplomaPrintArea: document.getElementById('diploma-print-area'),
        btnPrintDiploma: document.getElementById('btn-print-diploma'),
        
        // Diploma Output Fields
        dipClientName: document.getElementById('dip-client-name'),
        dipMainAchievement: document.getElementById('dip-main-achievement'),
        dipDefeatedObstacle: document.getElementById('dip-defeated-obstacle'),
        dipSkillsList: document.getElementById('dip-skills-list'),
        dipConclusion: document.getElementById('dip-conclusion'),
        dipDate: document.getElementById('dip-date')
    };

    // --- LocalStorage API Key Management ---
    if (localStorage.getItem('gemini_api_key')) {
        elements.geminiKey.value = localStorage.getItem('gemini_api_key');
    }
    if (localStorage.getItem('gemini_model')) {
        elements.geminiModel.value = localStorage.getItem('gemini_model');
    }

    elements.geminiKey.addEventListener('input', () => {
        localStorage.setItem('gemini_api_key', elements.geminiKey.value.trim());
    });

    elements.geminiModel.addEventListener('change', () => {
        localStorage.setItem('gemini_model', elements.geminiModel.value);
    });

    // --- Toggle Sidebar ---
    elements.toggleSidebar.addEventListener('click', () => {
        elements.sidebar.classList.toggle('collapsed');
    });

    // --- Input Mode Tab Switching ---
    const inputSelectors = [elements.btnSelectUrl, elements.btnSelectPaste, elements.btnSelectFile];
    const inputPanels = [elements.panelUrl, elements.panelPaste, elements.panelFile];

    inputSelectors.forEach(button => {
        button.addEventListener('click', () => {
            inputSelectors.forEach(btn => btn.classList.remove('active'));
            inputPanels.forEach(p => p.classList.remove('active'));

            button.classList.add('active');
            const type = button.getAttribute('data-type');
            if (type === 'url') elements.panelUrl.classList.add('active');
            if (type === 'paste') elements.panelPaste.classList.add('active');
            if (type === 'file') elements.panelFile.classList.add('active');
        });
    });

    // --- Helper: Update Loaded Content Indicator ---
    function updateContentState(text, sourceInfo = "") {
        loadedNotesText = text.trim();
        if (loadedNotesText.length > 0) {
            elements.indicatorText.textContent = `Notas listas (${loadedNotesText.length} caracteres)${sourceInfo ? " - " + sourceInfo : ""}`;
            elements.contentIndicator.style.display = 'flex';
        } else {
            elements.contentIndicator.style.display = 'none';
        }
    }

    // Clear content handler
    elements.btnClearContent.addEventListener('click', () => {
        loadedNotesText = "";
        elements.docUrl.value = "";
        elements.notesPaste.value = "";
        elements.fileInput.value = "";
        elements.urlStatus.textContent = "Introduce un enlace público de Google Docs para extraer su contenido.";
        elements.pasteStatus.textContent = "Las notas ingresadas aquí se utilizarán para la tarea seleccionada.";
        elements.fileStatus.textContent = "Ningún archivo cargado.";
        updateContentState("");
    });

    // --- Input Handler 1: Google Docs Import ---
    elements.btnImportUrl.addEventListener('click', async () => {
        const url = elements.docUrl.value.trim();
        if (!url) {
            alert("Por favor, ingresa una URL válida de Google Docs.");
            return;
        }

        elements.importSpinner.style.display = "inline-block";
        elements.btnImportUrl.disabled = true;
        elements.urlStatus.textContent = "Descargando contenido desde Google Drive...";
        
        try {
            const response = await fetch('/api/fetch-doc', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: url })
            });

            const data = await response.json();
            if (response.ok && data.text) {
                updateContentState(data.text, "Google Docs");
                elements.urlStatus.innerHTML = `<span style="color: var(--accent-success);">¡Importación exitosa! Documento cargado correctamente.</span>`;
            } else {
                throw new Error(data.error || "Ocurrió un problema desconocido.");
            }
        } catch (error) {
            console.error(error);
            elements.urlStatus.innerHTML = `<span style="color: hsl(360, 60%, 65%);">Error: ${error.message}</span>`;
            updateContentState("");
        } finally {
            elements.importSpinner.style.display = "none";
            elements.btnImportUrl.disabled = false;
        }
    });

    // --- Input Handler 2: Paste notes ---
    elements.notesPaste.addEventListener('input', () => {
        const text = elements.notesPaste.value;
        updateContentState(text, "Texto copiado");
        if (text.trim().length > 0) {
            elements.pasteStatus.textContent = `Guardado temporal de ${text.trim().length} caracteres.`;
        } else {
            elements.pasteStatus.textContent = "Las notas ingresadas aquí se utilizarán para la tarea seleccionada.";
        }
    });

    // --- Input Handler 3: File drag & drop or click select ---
    elements.dropZone.addEventListener('click', () => {
        elements.fileInput.click();
    });

    elements.fileInput.addEventListener('change', handleFileSelect);

    elements.dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.dropZone.classList.add('dragover');
    });

    ['dragleave', 'drop'].forEach(eventName => {
        elements.dropZone.addEventListener(eventName, (e) => {
            elements.dropZone.classList.remove('dragover');
        });
    });

    elements.dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            elements.fileInput.files = files;
            processFile(files[0]);
        }
    });

    function handleFileSelect(e) {
        if (e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    }

    function processFile(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const text = e.target.result;
            updateContentState(text, file.name);
            elements.fileStatus.innerHTML = `<span style="color: var(--accent-success);">Archivo '${file.name}' cargado con éxito.</span>`;
        };
        reader.onerror = function() {
            elements.fileStatus.innerHTML = `<span style="color: hsl(360, 60%, 65%);">Error al leer el archivo.</span>`;
            updateContentState("");
        };
        reader.readAsText(file);
    }

    // --- Navigation Tabs for Tasks ---
    elements.tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            elements.tabButtons.forEach(btn => btn.classList.remove('active'));
            elements.taskPanels.forEach(p => p.classList.remove('active'));

            button.classList.add('active');
            const task = button.getAttribute('data-task');
            document.getElementById(`task-panel-${task}`).classList.add('active');
        });
    });

    // --- Gemini API Invocation Core ---
    async function callGemini(prompt, isJson = false) {
        const apiKey = elements.geminiKey.value.trim();
        const model = elements.geminiModel.value;

        if (!apiKey) {
            alert("Por favor, ingresa tu Gemini API Key en el panel de configuración de la izquierda.");
            throw new Error("Clave de API no provista");
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        const requestBody = {
            contents: [
                {
                    parts: [
                        { text: prompt }
                    ]
                }
            ]
        };

        if (isJson) {
            requestBody.generationConfig = {
                responseMimeType: "application/json"
            };
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errData = await response.json();
            const errMsg = errData.error?.message || "Error desconocido";
            throw new Error(errMsg);
        }

        const resData = await response.json();
        if (!resData.candidates || resData.candidates.length === 0) {
            throw new Error("La IA no devolvió ninguna respuesta. Intenta de nuevo.");
        }
        
        const outputText = resData.candidates[0].content.parts[0].text;
        
        if (isJson) {
            try {
                return JSON.parse(outputText.trim());
            } catch (e) {
                console.error("JSON parse error on raw output:", outputText);
                throw new Error("La IA no devolvió un JSON válido. Reintenta la generación.");
            }
        }
        
        return outputText;
    }

    // Helper to validate loaded content
    function validateContent() {
        if (!loadedNotesText || loadedNotesText.trim().length < 50) {
            alert("Por favor, importa o escribe las notas de las sesiones antes de continuar (se requieren mínimo 50 caracteres para un análisis consistente).");
            return false;
        }
        return true;
    }

    // --- Task 1: Generate Summary ---
    elements.btnGenerateSummary.addEventListener('click', async () => {
        if (!validateContent()) return;

        elements.summarySpinner.style.display = "inline-block";
        elements.btnGenerateSummary.disabled = true;
        elements.placeholderSummary.textContent = "Analizando sesiones clínicas... (Esto puede tomar unos segundos)";
        elements.placeholderSummary.style.display = "block";
        elements.displaySummary.style.display = "none";

        const prompt = `Eres un psicoterapeuta clínico experto con formación actualizada en los diagnósticos del DSM-5 y especialización profunda en la Terapia Narrativa (de Michael White).

Tu tarea es realizar un resumen terapéutico clínico estructurado del proceso a lo largo de las sesiones descritas en las notas provistas.

Requisitos clínicos e instruccionales:
1. Enfoque Narrativo Principal: Analiza el proceso centrándote en cómo el consultante interactúa con el Problema. Describe cómo se ha externalizado el malestar, el mapeo de los efectos del problema en la vida del consultante, y el mapeo de la influencia del consultante sobre el problema.
2. Logros Clínicos y Acontecimientos Extraordinarios (Unique Outcomes): Resalta detalladamente los avances del consultante, identificando momentos específicos de resistencia, saberes locales o excepciones donde logró desafiar el dominio del relato problemático dominante.
3. Tips de Integración Teórica Complementaria: Agrega un apartado final muy breve con pequeños consejos/tips clínicos (una o dos líneas cada uno) desde los siguientes marcos teóricos:
   - Modelo Psicodinámico Contemporáneo (ej. dinámicas relacionales o de transferencia de fondo).
   - Terapia Sistémica (ej. dinámicas relacionales o el rol del problema en su sistema familiar/social).
   - Terapia Humanista (ej. necesidades de autenticidad, autorrealización o aceptación incondicional).
4. Citas y Expresiones Literales (Crítico): Debes usar expresiones literales que aparecen en las notas. Agrega citas textuales cortas entre comillas ("...") dentro del análisis clínico, y recopila al menos 4 citas exactas significativas del consultante en la tabla final.

Por favor, estructura tu respuesta estrictamente en formato Markdown utilizando el siguiente esquema:

# Resumen de Proceso Terapéutico
## 1. Datos Generales y Contexto Clínico
(Resumen breve del proceso registrado, número de sesiones e hipótesis diagnósticas descriptivas del DSM-5)

## 2. Mapeo del Problema y Ejes de Conflicto (Enfoque Narrativo)
(Descripción externalizada del problema y de qué formas ha intentado gobernar la vida del consultante)

## 3. Logros e Hitos de Resistencia (Acontecimientos Extraordinarios)
(Identificación de saberes locales, excepciones y momentos donde el consultante reclamó su territorio)

## 4. Tips Clínicos Complementarios
*   **Mirada Psicodinámica**: (Tip muy sintético de 1-2 líneas)
*   **Mirada Sistémica**: (Tip muy sintético de 1-2 líneas)
*   **Mirada Humanista**: (Tip muy sintético de 1-2 líneas)

## 5. Voces de la Terapia: Expresiones Literales del Consultante
| Expresión Literal (Cita Textual) | Hito Clínico / Logro Asociado |
| :--- | :--- |
| "Cita 1 exacta del texto" | Breve análisis de su relevancia y avance |
| "Cita 2 exacta del texto" | Breve análisis de su relevancia y avance |

Notas del proceso terapéutico:
---
${loadedNotesText}
---`;

        try {
            const result = await callGemini(prompt);
            elements.placeholderSummary.style.display = "none";
            elements.displaySummary.innerHTML = marked.parse(result);
            elements.displaySummary.style.display = "block";
        } catch (error) {
            console.error(error);
            elements.placeholderSummary.innerHTML = `<span style="color: hsl(360, 60%, 65%);">Error al generar resumen: ${error.message}</span>`;
        } finally {
            elements.summarySpinner.style.display = "none";
            elements.btnGenerateSummary.disabled = false;
        }
    });

    // --- Task 2: Generate Interventions ---
    elements.btnGenerateInterventions.addEventListener('click', async () => {
        if (!validateContent()) return;

        elements.interventionsSpinner.style.display = "inline-block";
        elements.btnGenerateInterventions.disabled = true;
        elements.placeholderInterventions.textContent = "Elaborando propuestas de intervención y preguntas clínicas...";
        elements.placeholderInterventions.style.display = "block";
        elements.displayInterventions.style.display = "none";

        const prompt = `Eres un psicoterapeuta experto en Terapia Narrativa y diagnóstico clínico.

Analiza las notas de las sesiones clínicas provistas y genera una propuesta de intervención extremadamente sintetizada para tu próxima sesión (diseñada para ser leída por el terapeuta en 3 minutos antes de iniciar).

Requisitos de la propuesta:
1. Síntesis y Enlace Temporal: Ofrece exactamente TRES ideas de exploración concretas y sintéticas para la próxima sesión. Estas ideas deben articular lo último que se trabajó en la sesión más reciente (última sesión registrada en las notas) con una visión longitudinal de todo el proceso terapéutico de fondo.
2. Orientación Teórica: El foco de las exploraciones debe ser la Terapia Narrativa (preguntas de externalización, de doble escucha o de re-autoría). Agrega al final un apartado de "Tips Complementarios Rápidos" (una sola línea cada uno) desde enfoques psicodinámico, sistémico y humanista.
3. Vinculación Literal: En cada una de las 3 ideas a explorar, incluye e ilustra la intervención enlazándola con una cita literal ("entre comillas") del consultante obtenida de las notas.

Por favor, estructura tu respuesta estrictamente en formato Markdown utilizando el siguiente esquema:

# Próxima Sesión: Guía de 3 Minutos
## Articulación Clínica (Último Trabajo vs. Proceso General)
(Un solo párrafo corto que resuma la transición del último tema trabajado y su relación con la meta general del proceso)

## Tres Líneas Clave de Exploración (Enfoque Narrativo)
1.  **[Título de la Línea 1]**: Exploración de [tema] justificado por la cita literal "[cita]". Pregunta sugerida: "¿[Pregunta]?"
2.  **[Título de la Línea 2]**: Exploración de [tema] justificado por la cita literal "[cita]". Pregunta sugerida: "¿[Pregunta]?"
3.  **[Título de la Línea 3]**: Exploración de [tema] justificado por la cita literal "[cita]". Pregunta sugerida: "¿[Pregunta]?"

## Tips Rápidos Complementarios
*   **Psicodinámico**: (1 línea de tip)
*   **Sistémico**: (1 línea de tip)
*   **Humanista**: (1 línea de tip)

Notas del proceso terapéutico:
---
${loadedNotesText}
---`;

        try {
            const result = await callGemini(prompt);
            elements.placeholderInterventions.style.display = "none";
            elements.displayInterventions.innerHTML = marked.parse(result);
            elements.displayInterventions.style.display = "block";
        } catch (error) {
            console.error(error);
            elements.placeholderInterventions.innerHTML = `<span style="color: hsl(360, 60%, 65%);">Error al generar intervenciones: ${error.message}</span>`;
        } finally {
            elements.interventionsSpinner.style.display = "none";
            elements.btnGenerateInterventions.disabled = false;
        }
    });

    // --- Task 3: Generate Diploma ---
    elements.btnGenerateDiploma.addEventListener('click', async () => {
        if (!validateContent()) return;

        elements.diplomaSpinner.style.display = "inline-block";
        elements.btnGenerateDiploma.disabled = true;
        elements.placeholderDiploma.textContent = "Elaborando el contenido del diploma de Michael White... (Estructurando saberes)";
        elements.placeholderDiploma.style.display = "block";
        elements.diplomaPrintArea.style.display = "none";

        const overrideClientName = elements.clientName.value.trim();
        const overrideProblemName = elements.problemName.value.trim();
        const overrideAchievement = elements.achievementOverride.value.trim();
        const overrideComp1 = elements.compAchievement1.value.trim();
        const overrideComp2 = elements.compAchievement2.value.trim();
        const overrideComp3 = elements.compAchievement3.value.trim();

        const prompt = `Eres un terapeuta narrativo experto con un profundo entendimiento de la obra de Michael White.

Redacta de forma extremadamente sintética el contenido de un Certificado/Diploma de Cierre del proceso terapéutico (contra-documento). El diploma debe estructurarse en torno a tres componentes principales y caber holgadamente en una sola página sin desbordar.

Debes generar tu respuesta ESTRICTAMENTE como un objeto JSON con el formato y propiedades exactas descritas a continuación. No incluyas explicaciones en texto antes o después del JSON:

{
  "clientName": "Nombre del consultante (Si se proporciona en la información prioritaria, úsalo tal cual)",
  "mainAchievement": "El principal logro terapéutico conquistado por la persona (máximo 12 palabras, redactado en infinitivo, ej. 'conectar con su valor propio y establecer límites')",
  "defeatedObstacle": "El principal obstáculo, externalizado y derrotado, escrito en MAYÚSCULAS (ej. 'EL OGRO DE LA EXIGENCIA')",
  "complementaryAchievements": [
    "Logro complementario 1 corto (máximo 12 palabras) que incluya obligatoriamente una expresión literal corta entre comillas.",
    "Logro complementario 2 corto (máximo 12 palabras) que incluya obligatoriamente una expresión literal corta entre comillas.",
    "Logro complementario 3 opcional y corto (máximo 12 palabras) que incluya una expresión literal corta entre comillas (opcional, máx. 3 elementos en total en este array)"
  ],
  "conclusion": "Declaración de cierre muy corta (máximo 20 palabras) reconociendo al consultante como autor de su historia.",
  "date": "Texto formal de la fecha actual (ej. '3 de junio de 2026')"
}

Información prioritaria para reescritura:
${overrideClientName ? `- Usar obligatoriamente este nombre de consultante: ${overrideClientName}` : ''}
${overrideProblemName ? `- Usar obligatoriamente este nombre del obstáculo/problema: ${overrideProblemName}` : ''}
${overrideAchievement ? `- Usar obligatoriamente este logro terapéutico principal conquistado: ${overrideAchievement}` : ''}
${overrideComp1 ? `- Usar obligatoriamente este logro complementario 1: ${overrideComp1}` : ''}
${overrideComp2 ? `- Usar obligatoriamente este logro complementario 2: ${overrideComp2}` : ''}
${overrideComp3 ? `- Usar obligatoriamente este logro complementario 3: ${overrideComp3}` : ''}

Notas del proceso terapéutico:
---
${loadedNotesText}
---`;

        try {
            const data = await callGemini(prompt, true);
            
            // Populate Diploma Fields
            elements.dipClientName.textContent = data.clientName || overrideClientName || "Consultante";
            elements.dipMainAchievement.textContent = overrideAchievement || data.mainAchievement || "reconquistar su espacio";
            elements.dipDefeatedObstacle.textContent = data.defeatedObstacle || overrideProblemName || "EL PROBLEMA";
            
            // Clear and populate skills (complementary achievements)
            elements.dipSkillsList.innerHTML = "";
            const apiAchievements = data.complementaryAchievements || data.skills || [];
            
            // Render overrides or fall back to API values
            const finalAchievements = [];
            for (let i = 0; i < 3; i++) {
                let itemText = "";
                if (i === 0) itemText = overrideComp1 || apiAchievements[0];
                else if (i === 1) itemText = overrideComp2 || apiAchievements[1];
                else if (i === 2) itemText = overrideComp3 || apiAchievements[2];
                
                if (itemText) {
                    finalAchievements.push(itemText);
                }
            }

            if (finalAchievements.length > 0) {
                finalAchievements.forEach(achievement => {
                    const li = document.createElement('li');
                    li.textContent = achievement;
                    elements.dipSkillsList.appendChild(li);
                });
            } else {
                elements.dipSkillsList.innerHTML = "<li>Habilidad de resistencia documentada</li>";
            }

            elements.dipConclusion.textContent = data.conclusion || "Declaración de soberanía e identidad preferida.";
            elements.dipDate.textContent = `Otorgado formalmente el ${data.date || new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}`;

            // Toggle UI Visibility
            elements.placeholderDiploma.style.display = "none";
            elements.diplomaPrintArea.style.display = "flex";
        } catch (error) {
            console.error(error);
            elements.placeholderDiploma.innerHTML = `<span style="color: hsl(360, 60%, 65%);">Error al generar diploma: ${error.message}</span>`;
        } finally {
            elements.diplomaSpinner.style.display = "none";
            elements.btnGenerateDiploma.disabled = false;
        }
    });

    // --- Copy to Clipboard Actions ---
    elements.btnCopySummary.addEventListener('click', () => {
        const text = elements.displaySummary.innerText;
        copyTextToClipboard(text);
    });

    elements.btnCopyInterventions.addEventListener('click', () => {
        const text = elements.displayInterventions.innerText;
        copyTextToClipboard(text);
    });

    function copyTextToClipboard(text) {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            alert("Contenido copiado al portapapeles con éxito.");
        }).catch(err => {
            console.error("Error al copiar:", err);
        });
    }

    // --- Printing Workflows (PDF generation) ---
    elements.btnPrintSummary.addEventListener('click', () => {
        printPage('print-summary-mode');
    });

    elements.btnPrintInterventions.addEventListener('click', () => {
        printPage('print-interventions-mode');
    });

    elements.btnPrintDiploma.addEventListener('click', () => {
        printPage('print-diploma-mode');
    });

    function printPage(printClass) {
        // Add specific class to body to toggle CSS page configuration
        document.body.className = '';
        document.body.classList.add(printClass);
        
        // Let UI update and trigger print
        setTimeout(() => {
            window.print();
            // Clean up class
            document.body.classList.remove(printClass);
        }, 150);
    }
});
