# GREEN-API: что нужно для чата

Приложение использует инстанс Telegram.

Документация:

- Telegram: https://green-api.com/telegram/docs/
- MAX: https://green-api.com/v3/docs/

Кабинет: https://console.green-api.com/

Инстанс создаётся под конкретный мессенджер. Параметры доступа:

- `apiUrl`
- `mediaUrl`
- `idInstance`
- `apiTokenInstance`

Тип инстанса в уведомлениях:

- Telegram: `typeInstance = "telegram"`
- MAX: `typeInstance = "v3"`

Методы вызываются одинаково:

```text
{{apiUrl}}/waInstance{{idInstance}}/{method}/{{apiTokenInstance}}
```

Для MAX префикс `/v3/` необязателен.

Браузер может ходить в GREEN-API напрямую: у API обычно есть CORS `Access-Control-Allow-Origin: *`. Токен при этом остаётся на клиенте, это нормально для тестового, если пользователь сам вводит свои данные.

## Подготовка инстанса

1. Зарегистрироваться в кабинете GREEN-API.
2. Создать инстанс нужного мессенджера. Бесплатный тариф Developer обычно достаточен для теста.
3. Авторизовать инстанс.
4. Включить получение входящих уведомлений.
5. Оставить `webhookUrl` пустым, иначе `ReceiveNotification` не работает.

Для HTTP API настройки такие:

```json
{
  "webhookUrl": "",
  "incomingWebhook": "yes"
}
```

Приложение проверяет эти поля через `GetSettings`. При пустом `webhookUrl` оно при необходимости включает только `incomingWebhook` через `SetSettings`. Если webhook уже настроен, приложение не меняет его автоматически. После `SetSettings` инстанс может перезапускаться несколько минут.

Проверка состояния:

```text
GET {{apiUrl}}/waInstance{{idInstance}}/getStateInstance/{{apiTokenInstance}}
```

Нужен статус `authorized`.

## Авторизация

MAX:

- поставить приложение MAX;
- Профиль → Устройства → Войти по QR-коду;
- в кабинете GREEN-API получить QR и отсканировать его;
- для QR сейчас нужно отключить пароль входа в MAX.

Telegram:

- Настройки → Устройства → Подключить устройство;
- в кабинете GREEN-API получить QR и отсканировать его.

## Создание чата по номеру

ТЗ просит ввести номер телефона получателя и создать чат.

Рекомендуемый путь:

1. Нормализовать номер до цифр, например `79991234567`.
2. Вызвать `CheckAccount`.
3. Если `exist = true`, сохранить `chatId` и открыть чат.
4. Если аккаунта нет, показать ошибку.

Telegram `CheckAccount`:

```text
POST {{apiUrl}}/waInstance{{idInstance}}/checkAccount/{{apiTokenInstance}}
```

```json
{
  "phoneNumber": 79991234567
}
```

Успешный ответ Telegram:

```json
{
  "exist": true,
  "chatId": "10000000",
  "username": "@username",
  "phoneNumber": 79991234567,
  "fromCache": true
}
```

Для Telegram `chatId` личного чата — положительное число-строка, без `@c.us`. Формат `79991234567@c.us` оставлен только для совместимости. Лучше слать по `chatId` из `CheckAccount`.

Для MAX `CheckAccount` тоже возвращает `chatId`. Документация MAX просит перед отправкой получить идентификатор чата.

Не долбить `CheckAccount` одним и тем же несуществующим номером: мессенджер может ограничить аккаунт.

## Отправка текста

ТЗ требует именно `SendMessage`.

```text
POST {{apiUrl}}/waInstance{{idInstance}}/sendMessage/{{apiTokenInstance}}
```

```json
{
  "chatId": "10000000",
  "message": "Привет"
}
```

Ответ:

```json
{
  "idMessage": "1763115112345"
}
```

Лимиты текста:

- MAX: до 4000 символов
- Telegram: до 4096 символов

После принятия сообщения в очередь (`idMessage`) сразу показать исходящее сообщение в UI. Это не подтверждение доставки. Не ждать входящего уведомления о своём же сообщении.

## Получение сообщений

ТЗ требует HTTP API, не webhook.

Цикл:

1. `GET {{apiUrl}}/waInstance{{idInstance}}/receiveNotification/{{apiTokenInstance}}?receiveTimeout=5`
2. Если ответ пустой, повторить.
3. Если пришло уведомление, обработать `body`.
4. Удалить его: `DELETE {{apiUrl}}/waInstance{{idInstance}}/deleteNotification/{{apiTokenInstance}}/{{receiptId}}`
5. Только после удаления запрашивать следующее.

Если не вызвать `DeleteNotification`, очередь будет отдавать то же уведомление.

Входящий текст:

- `body.typeWebhook === "incomingMessageReceived"`
- `body.messageData.typeMessage === "textMessage"`
- текст: `body.messageData.textMessageData.textMessage`
- чат: `body.senderData.chatId`
- телефон: `body.senderData.senderPhoneNumber`

Другие `typeWebhook` и нетекстовые сообщения можно игнорировать, но уведомление всё равно нужно удалить из очереди.

Если входящее сообщение пришло из чата, которого ещё нет в UI, создать чат по `chatId` / телефону / имени.

Сопоставлять чаты лучше по `chatId`. Телефон хранить дополнительно, потому что пользователь создаёт диалог по номеру.

## Минимальный набор методов

- `GetStateInstance`
- `GetSettings`
- `SetSettings`
- `CheckAccount`
- `SendMessage`
- `ReceiveNotification`
- `DeleteNotification`

Этого достаточно для сценария ТЗ.

## Полезные ссылки

MAX:

- https://green-api.com/v3/docs/before-start/
- https://green-api.com/v3/docs/api/sending/SendMessage/
- https://green-api.com/v3/docs/api/receiving/technology-http-api/
- https://green-api.com/v3/docs/api/receiving/technology-http-api/ReceiveNotification/
- https://green-api.com/v3/docs/api/service/CheckAccount/

Telegram:

- https://green-api.com/telegram/docs/before-start/
- https://green-api.com/telegram/docs/api/sending/SendMessage/
- https://green-api.com/telegram/docs/api/receiving/technology-http-api/
- https://green-api.com/telegram/docs/api/receiving/technology-http-api/ReceiveNotification/
- https://green-api.com/telegram/docs/api/receiving/technology-http-api/DeleteNotification/
- https://green-api.com/telegram/docs/api/service/CheckAccount/
- https://green-api.com/telegram/docs/important-differences/
