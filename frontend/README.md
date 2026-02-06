# Ukrainian Military Drone Registry - Frontend

## Огляд

Повнофункціональний React + TypeScript фронтенд для системи обліку БПЛА Збройних Сил України.

## Технології

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool  
- **Material-UI** - Component library
- **Zustand** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **Recharts** - Analytics charts
- **Leaflet** - Tactical maps
- **date-fns** - Date formatting

## Структура проекту

```
src/
├── api/              # API clients для всіх endpoints
├── components/
│   ├── common/       # Переиспользуемые компоненти
│   └── layout/       # Layout компоненти (Header, Sidebar, etc.)
├── pages/            # Page компоненти
│   ├── Drones/       # Управління БПЛА
│   ├── Flights/      # Реєстр польотів
│   ├── Inventory/    # Інвентар
│   ├── Transfers/    # Переміщення між підрозділами
│   ├── Writeoffs/    # Списання
│   ├── Analytics/    # Аналітика та звіти
│   ├── Map/          # Тактична карта
│   ├── Admin/        # Адміністрування
│   └── Audit/        # Журнал подій
├── stores/           # Zustand stores
├── types/            # TypeScript типи
├── utils/            # Utilities (formatting, validation, constants)
├── App.tsx           # Main app component
└── main.tsx          # Entry point
```

## Функціональність

### Основні модулі

1. **Панель керування** - KPIs, статистика, графіки
2. **БПЛА** - CRUD операції, деталі, історія подій
3. **Польоти** - Реєстрація та відстеження місій
4. **Інвентар** - Управління запчастинами та обладнанням
5. **Телеметрія** - Завантаження та перегляд телеметричних даних
6. **Переміщення** - Workflow затвердження переміщень
7. **Списання** - Процес списання техніки
8. **Аналітика** - Графіки, тренди, ризик-аналіз
9. **Тактична карта** - Leaflet карта з позиціями та heatmap
10. **Аудит** - Blockchain-подібний журнал подій з хешами

### Безпека та контроль доступу

- **RBAC** - Role-based access control
- **Protected routes** - Route guards з перевіркою permissions
- **JWT authentication** - Token-based auth
- **Encrypted storage** - Sensitive data encryption

### UI/UX Features

- **Українська мова** - Повна локалізація інтерфейсу
- **Responsive design** - Адаптивний дизайн
- **Status indicators** - Колірні індикатори статусів
- **Confirmation dialogs** - Діалоги підтвердження критичних дій
- **Loading states** - Індикатори завантаження
- **Error handling** - Error boundary та відловлювання помилок
- **Notifications** - Toast notifications (success/error/warning)

## Встановлення та запуск

### Development

```bash
npm install
npm run dev
```

Додаток буде доступний на `http://localhost:3000`

### Production Build

```bash
npm run build
npm run preview
```

### Docker

```bash
docker build -t drone-registry-frontend .
docker run -p 3000:3000 drone-registry-frontend
```

Або використовуйте docker-compose з кореневої директорії проекту:

```bash
docker-compose up frontend
```

## Конфігурація

### Environment Variables

Створіть `.env` файл:

```env
VITE_API_URL=http://localhost:8000
```

### API Integration

API клієнт автоматично додає JWT токен до всіх запитів.
Базовий URL: `http://localhost:8000/api/v1`

## Stores (Zustand)

### authStore
- Управління користувачами та сесіями
- JWT token management
- Permissions checking

### droneStore
- CRUD операції для БПЛА
- Кешування даних

### inventoryStore
- Управління інвентарем
- Quantity adjustments

### notificationStore
- Toast notifications
- Auto-dismiss

## Компоненти

### Common Components

- **StatusChip** - Колірні індикатори статусів
- **ConfirmDialog** - Діалог підтвердження
- **EventTimeline** - Часова лінія подій з хешами
- **LoadingSpinner** - Індикатор завантаження
- **ErrorBoundary** - Обробка помилок

### Layout Components

- **AppLayout** - Основний layout
- **Header** - Top bar з user info
- **Sidebar** - Navigation з RBAC filtering
- **ProtectedRoute** - Route guard

## API Services

Кожен сервіс надає typed методи для взаємодії з backend:

- `authService` - Authentication
- `droneService` - Drones CRUD
- `flightService` - Flights management
- `inventoryService` - Inventory operations
- `telemetryService` - Telemetry upload/fetch
- `transferService` - Transfer workflows
- `writeoffService` - Writeoff processes
- `analyticsService` - Statistics and analytics
- `geoService` - Geo data and maps
- `adminService` - Admin operations
- `eventService` - Audit events

## Типізація

Всі типи визначені в `src/types/index.ts` та повністю відповідають backend моделям.

## Особливості реалізації

### Ukrainian Military Context

- Спеціалізовані категорії БПЛА (розвідка, ударний, камікадзе, РЕБ)
- Workflow переміщень між військовими підрозділами
- Причини списання (бойові втрати, технічна несправність)
- Типи місій (розвідка, ударна операція, патрулювання)

### Data Integrity

- Blockchain-подібна система аудиту
- Hash chains для подій
- Immutable event log

### Performance

- Lazy loading компонентів
- Efficient state management з Zustand
- Caching стратегії
- Оптимізовані API запити

## Тестування (готово до розширення)

```bash
npm run lint
```

## Ліцензія

Розроблено для Збройних Сил України
