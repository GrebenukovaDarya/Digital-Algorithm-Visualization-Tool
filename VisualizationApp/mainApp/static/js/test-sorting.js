class SortingTests {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    setupTestEnvironment() {
        if (!document.getElementById('visualization')) {
            const visualization = document.createElement('div');
            visualization.id = 'visualization';
            document.body.appendChild(visualization);
        }
    }
    addTest(name, testFunction) {
        this.tests.push({ name, testFunction });
    }

    async runTests() {
        
        this.setupTestEnvironment();

        for (const test of this.tests) {
            try {
                await test.testFunction();
                console.log(`${test.name} - тест пройден`);
                this.passed++;
            } catch (error) {
                console.error(`${test.name} - тест провален:`, error.message);
                this.failed++;
            }
            
            this.resetState();
            await this.delay(100);
        }

        this.printResults();
    }

    resetState() {
        comp_counter = 0;
        swap_counter = 0;
        isSorting = false;
        i = 0;
        j = 0;
        data = [];
        currentArray = [];
        n = 0;
    }

    printResults() {
        console.log('РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
        console.log(`Пройдено: ${this.passed}`);
        console.log(`Провалено: ${this.failed}`);
        console.log(`Общее количество: ${this.tests.length}`);
        console.log(`Успешность: ${((this.passed / this.tests.length) * 100).toFixed(1)}%`);
    }

    assertEqual(actual, expected, message = '') {
        if (actual !== expected) {
            throw new Error(`${message} Ожидалось: ${expected}, Получено: ${actual}`);
        }
    }

    assertTrue(condition, message = '') {
        if (!condition) {
            throw new Error(`${message} Условие ложно`);
        }
    }

    assertFalse(condition, message = '') {
        if (condition) {
            throw new Error(`${message} Условие истинно`);
        }
    }

    assertArraysEqual(arr1, arr2, message = '') {
        if (arr1.length !== arr2.length) {
            throw new Error(`${message} Разные длины массивов: ${arr1.length} vs ${arr2.length}`);
        }
        for (let i = 0; i < arr1.length; i++) {
            if (arr1[i] !== arr2[i]) {
                throw new Error(`${message} Элементы на позиции ${i} различаются: ${arr1[i]} vs ${arr2[i]}`);
            }
        }
    }
}


const tests = new SortingTests();

// ТЕСТЫ ВАЛИДАЦИИ
tests.addTest('Валидация корректного ввода', () => {
    const result = validateInput('1, 2, 3, 4, 5');
    tests.assertTrue(result, 'Корректный ввод должен проходить валидацию');
});

tests.addTest('Валидация некорректного ввода', () => {
    const result = validateInput('1, 2, abc, 4');
    tests.assertFalse(result, 'Некорректный ввод должен отклоняться');
});

tests.addTest('Валидация скорости - корректное значение', () => {
    const result = validateSpeed('500');
    tests.assertTrue(result, 'Скорость 500 мс должна быть валидной');
});

tests.addTest('Валидация скорости - слишком маленькое значение', () => {
    const result = validateSpeed('50');
    tests.assertFalse(result, 'Скорость 50 мс должна быть невалидной');
});

tests.addTest('Валидация скорости - слишком большое значение', () => {
    const result = validateSpeed('15000');
    tests.assertFalse(result, 'Скорость 15000 мс должна быть невалидной');
});

// ТЕСТЫ ГЕНЕРАЦИИ МАССИВОВ
tests.addTest('Генерация случайного массива', () => {
    const len = 5;
    const array = randomArray(len);
    tests.assertEqual(array.length, len, 'Длина массива должна соответствовать запрошенной');
    
    for (const num of array) {
        tests.assertTrue(typeof num === 'number', 'Все элементы должны быть числами');
        tests.assertTrue(num >= 0 && num <= 100, 'Элементы должны быть в диапазоне 0-100');
    }
});

tests.addTest('Генерация обратно отсортированного массива', () => {
    const len = 5;
    const array = reverseSortedArray(len);
    tests.assertEqual(array.length, len);
    
    for (let i = 0; i < array.length - 1; i++) {
        tests.assertTrue(array[i] >= array[i + 1], 'Массив должен быть отсортирован по убыванию');
    }
});

tests.addTest('Генерация почти отсортированного массива', () => {
    const len = 10;
    const array = almostSortedArray(len);
    tests.assertEqual(array.length, len);
    
    let inversions = 0;
    for (let i = 0; i < array.length - 1; i++) {
        if (array[i] > array[i + 1]) {
            inversions++;
        }
    }
    tests.assertTrue(inversions > 0 && inversions <= len * 0.3, 'Должно быть небольшое количество инверсий');
});

// ТЕСТЫ ВИЗУАЛИЗАЦИИ
tests.addTest('Визуализация - создание элементов', () => {
    const testData = '1,2,3';
    visualise(testData);
    
    const circles = document.querySelectorAll('#visualization circle');
    tests.assertEqual(circles.length, 3, 'Должно быть создано 3 круга');
    
    const texts = document.querySelectorAll('#visualization text');
    tests.assertEqual(texts.length, 3, 'Должно быть создано 3 текстовых элемента');
});

tests.addTest('Визуализация - правильные значения', () => {
    const testData = '10,20,30';
    visualise(testData);
    
    const texts = document.querySelectorAll('#visualization text');
    tests.assertEqual(texts[0].textContent, '10');
    tests.assertEqual(texts[1].textContent, '20');
    tests.assertEqual(texts[2].textContent, '30');
});

// ТЕСТЫ АЛГОРИТМОВ СОРТИРОВКИ
tests.addTest('Bubble Sort', async () => {
    data = [5, 3, 1, 4, 2];
    currentArray = [...data];
    n = data.length;
    sortName = 'bubbleSort';
    
    await bubbleSortStep();
    
    tests.assertEqual(comp_counter, 1, 'Счетчик сравнений должен увеличиться');
    tests.assertTrue(swap_counter >= 0, 'Счетчик перестановок должен увеличиться');
});

tests.addTest('Selection Sort', async () => {
    data = [5, 3, 1, 4, 2];
    currentArray = [...data];
    n = data.length;
    sortName = 'selectionSort';
    i = 0;
    j = 1;
    minIndex = 0;
    
    await selectionSortStep();
    
    tests.assertEqual(comp_counter, 1, 'Счетчик сравнений должен увеличиться');
});

tests.addTest('Insertion Sort', async () => {
    data = [5, 3, 1, 4, 2];
    currentArray = [...data];
    n = data.length;
    sortName = 'insertionSort';
    i = 1;
    j = 0;
    temprIndex = 1;
    
    await insertionSortStep();
    
    tests.assertTrue(comp_counter >= 0, 'Счетчик сравнений может увеличиться');
});

// ТЕСТЫ СЧЕТЧИКОВ
tests.addTest('Обновление счетчиков', () => {
    if (!document.getElementById('comp-counter')) {
        const compCounter = document.createElement('span');
        compCounter.id = 'comp-counter';
        document.body.appendChild(compCounter);
    }
    if (!document.getElementById('swap-counter')) {
        const swapCounter = document.createElement('span');
        swapCounter.id = 'swap-counter';
        document.body.appendChild(swapCounter);
    }
    
    comp_counter = 5;
    swap_counter = 3;
    
    updateCounters();
    
    tests.assertEqual(document.getElementById('comp-counter').textContent, '5');
    tests.assertEqual(document.getElementById('swap-counter').textContent, '3');
});


document.addEventListener('DOMContentLoaded', () => {
    const testButton = document.createElement('button');
    testButton.textContent = 'тестировать';
    testButton.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        z-index: 10000;
        padding: 10px 15px;
    `;
    testButton.onclick = () => tests.runTests();
    document.body.appendChild(testButton);
});

window.SortingTests = SortingTests;
window.runAllTests = () => tests.runTests();