import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyOrder, statedBudget } from './orders.mjs';

test('keeps client requests, with and without a budget', () => {
  for (const text of ['Ищу моушн-дизайнера для ролика о продукте', 'Нужна 3D анимация упаковки, бюджет 80 000 ₽',
    'Нужен рекламный ролик нейросетью, бюджет 50к', 'Кто может сделать анимацию логотипа?', 'Ищем аниматора на проект'])
    assert.ok(classifyOrder(text), text);
});
test('drops sellers, cheap orders and unrelated posts', () => {
  for (const text of ['Я моушн-дизайнер, ищу проекты', 'Делаю крутые видео, нужен ролик — пишите', 'Нужен ролик с анимацией за 5000 руб',
    'Нужна анимация, бюджет до 10 тыс', 'Ищу аниматора на детский праздник', 'Ищем моушн-дизайнера в штат, зарплата 100 000 ₽', 'Посмотрел классный мультфильм'])
    assert.equal(classifyOrder(text), null, text);
});
test('reads amounts', () => {
  assert.equal(statedBudget('бюджет 30-50 тыс').value, 50000);
  assert.equal(statedBudget('плачу 40 000 рублей').value, 40000);
  assert.equal(statedBudget('ролик на 15 секунд в 3D'), null);
});
