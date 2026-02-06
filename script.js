document.addEventListener('DOMContentLoaded', () => {
    const testSelect = document.getElementById('test-select');
    const testSearch = document.getElementById('test-search');
    const questionsList = document.getElementById('questions-list');
    const testTitle = document.getElementById('test-title');
    const testDescription = document.getElementById('test-description');
    const testResults = document.getElementById('test-results');
    const scoreDisplay = document.getElementById('score-display');
    const restartBtn = document.getElementById('restart-btn');

    let currentTestData = null;
    let score = 0;
    let answeredQuestions = 0;
    let totalQuestions = 0;

    // Cargar test al seleccionar
    testSelect.addEventListener('change', async (e) => {
        const testPath = e.target.value;
        if (testPath) {
            await loadTest(testPath);
        }
    });

    // Buscador de tests (filtra el select)
    testSearch.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        Array.from(testSelect.options).forEach(option => {
            if (option.value === "") return;
            const text = option.text.toLowerCase();
            option.style.display = text.includes(term) ? 'block' : 'none';
        });
    });

    async function loadTest(path) {
        try {
            const response = await fetch(path);
            currentTestData = await response.json();
            displayTest();
        } catch (error) {
            console.error('Error cargando el test:', error);
            alert('No se pudo cargar el test seleccionado.');
        }
    }

    function displayTest() {
        questionsList.innerHTML = '';
        testResults.classList.add('hidden');
        testTitle.textContent = currentTestData.titulo;
        testDescription.textContent = currentTestData.descripcion;
        
        score = 0;
        answeredQuestions = 0;
        
        const allQuestions = [];
        currentTestData.partes.forEach(parte => {
            parte.preguntas.forEach(q => {
                allQuestions.push({ ...q, parte: parte.nombre });
            });
        });

        totalQuestions = allQuestions.length;

        allQuestions.forEach((q, index) => {
            const card = document.createElement('div');
            card.className = 'question-card';
            
            let html = `
                <div class="question-text">${index + 1}. [${q.parte}] ${q.pregunta}</div>
            `;

            if (q.imagen) {
                // Ajustar ruta de imagen relativa al JSON si es necesario
                // Asumimos que las imágenes están en la misma carpeta o subcarpeta
                const imgPath = `auxiliar-administrativo/test1/${q.imagen}`;
                html += `<img src="${imgPath}" class="question-image" alt="Imagen pregunta">`;
            }

            html += `<ul class="options-list">`;
            for (const [key, value] of Object.entries(q.options || q.opciones)) {
                html += `
                    <li class="option-item" data-question-id="${q.id}" data-option="${key}">
                        ${key.toUpperCase()}) ${value}
                    </li>
                `;
            }
            html += `</ul>`;
            
            card.innerHTML = html;
            questionsList.appendChild(card);
        });

        // Event delegation para las opciones
        questionsList.addEventListener('click', handleOptionClick);
    }

    function handleOptionClick(e) {
        const item = e.target.closest('.option-item');
        if (!item || item.classList.contains('disabled')) return;

        const questionId = item.dataset.questionId;
        const selectedOption = item.dataset.option.toLowerCase();
        
        // Encontrar la pregunta en los datos
        let questionData = null;
        for (const parte of currentTestData.partes) {
            questionData = parte.preguntas.find(p => p.id == questionId);
            if (questionData) break;
        }

        if (!questionData) return;

        const correctOption = questionData.respuesta.toLowerCase();
        const parentList = item.parentElement;
        const options = parentList.querySelectorAll('.option-item');

        // Marcar respuestas
        options.forEach(opt => {
            opt.classList.add('disabled');
            const optKey = opt.dataset.option.toLowerCase();
            if (optKey === correctOption) {
                opt.classList.add('correct');
            } else if (optKey === selectedOption && selectedOption !== correctOption) {
                opt.classList.add('incorrect');
            }
        });

        if (selectedOption === correctOption) {
            score++;
        }

        answeredQuestions++;
        if (answeredQuestions === totalQuestions) {
            showFinalResults();
        }
    }

    function showFinalResults() {
        testResults.classList.remove('hidden');
        scoreDisplay.textContent = `Has acertado ${score} de ${totalQuestions} preguntas. (${((score/totalQuestions)*100).toFixed(2)}%)`;
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }

    restartBtn.addEventListener('click', () => {
        displayTest();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
