USE KSUP_DB;
GO

-- Очистка данных
DELETE FROM Time_entry;
DELETE FROM Assignment;
DELETE FROM Task;
DELETE FROM Project;
DELETE FROM Report;
DELETE FROM Status;
DELETE FROM Employee;
GO

-- Сброс счетчиков идентификаторов
DBCC CHECKIDENT ('Time_entry', RESEED, 0);
DBCC CHECKIDENT ('Assignment', RESEED, 0);
DBCC CHECKIDENT ('Task', RESEED, 0);
DBCC CHECKIDENT ('Project', RESEED, 0);
DBCC CHECKIDENT ('Report', RESEED, 0);
DBCC CHECKIDENT ('Status', RESEED, 0);
DBCC CHECKIDENT ('Employee', RESEED, 0);
GO

-- Вставка статусов задач
INSERT INTO Status (name) VALUES
('Создана'),
('В работе'),
('На проверке'),
('Завершена'),
('Отменена');
GO

-- Вставка сотрудников (пароли: 123456, хеш bcrypt)
-- Для тестирования используем простой хеш, в продакшене нужен bcrypt
-- Пароль 123456 -> $2b$10$rOzJqZqZqZqZqZqZqZqZqO (пример, в реальности нужен правильный bcrypt)
INSERT INTO Employee (fio, email, phone, hire_date, active, role, password_hash) VALUES
('Иванов Иван Иванович', 'director@chizh.ru', '79001234567', '2020-01-15', 1, 'Руководитель', '$2b$10$rOzJqZqZqZqZqZqZqZqZqO'),
('Петрова Мария Сергеевна', 'pm@chizh.ru', '79001234568', '2021-03-20', 1, 'PM', '$2b$10$rOzJqZqZqZqZqZqZqZqZqO'),
('Сидоров Алексей Петрович', 'employee@chizh.ru', '79001234569', '2022-06-10', 1, 'Исполнитель', '$2b$10$rOzJqZqZqZqZqZqZqZqZqO');
GO

-- Вставка проектов
INSERT INTO Project (name, description, budget_plan, budget_fact, start_plan, end_plan, priority, is_archived) VALUES
('Разработка веб-портала', 'Создание корпоративного веб-портала для управления проектами', 500000.00, 0, '2024-01-01', '2024-06-30', 1, 0),
('Внедрение CRM системы', 'Внедрение системы управления клиентами', 300000.00, 50000.00, '2024-02-01', '2024-05-31', 2, 0);
GO

-- Вставка задач
DECLARE @status_created INT = (SELECT status_id FROM Status WHERE name = 'Создана');
DECLARE @status_in_progress INT = (SELECT status_id FROM Status WHERE name = 'В работе');
DECLARE @status_review INT = (SELECT status_id FROM Status WHERE name = 'На проверке');
DECLARE @project1 INT = 1;
DECLARE @project2 INT = 2;

INSERT INTO Task (project_id, status_id, name, description, priority, start_plan, end_plan, effort_plan) VALUES
(@project1, @status_created, 'Проектирование архитектуры', 'Разработка архитектуры веб-портала', 1, '2024-01-01', '2024-01-15', 40),
(@project1, @status_in_progress, 'Разработка фронтенда', 'Создание пользовательского интерфейса', 1, '2024-01-16', '2024-03-31', 120),
(@project1, @status_review, 'Разработка бэкенда', 'Создание серверной части приложения', 1, '2024-02-01', '2024-04-30', 100),
(@project2, @status_created, 'Анализ требований', 'Сбор и анализ требований к CRM системе', 2, '2024-02-01', '2024-02-15', 20),
(@project2, @status_in_progress, 'Настройка CRM', 'Настройка и конфигурация CRM системы', 2, '2024-02-16', '2024-04-30', 60);
GO

-- Вставка назначений
DECLARE @employee_pm INT = (SELECT employee_id FROM Employee WHERE email = 'pm@chizh.ru');
DECLARE @employee_exec INT = (SELECT employee_id FROM Employee WHERE email = 'employee@chizh.ru');
DECLARE @task1 INT = 1;
DECLARE @task2 INT = 2;
DECLARE @task3 INT = 3;
DECLARE @task4 INT = 4;
DECLARE @task5 INT = 5;

INSERT INTO Assignment (employee_id, task_id, role_on_task, allocation_pct, hourly_rate, date_from, date_to) VALUES
(@employee_pm, @task1, 'Руководитель проекта', 50, 2000.00, '2024-01-01', '2024-01-15'),
(@employee_exec, @task2, 'Разработчик', 100, 1500.00, '2024-01-16', '2024-03-31'),
(@employee_exec, @task3, 'Разработчик', 100, 1500.00, '2024-02-01', '2024-04-30'),
(@employee_pm, @task4, 'Аналитик', 50, 2000.00, '2024-02-01', '2024-02-15'),
(@employee_exec, @task5, 'Настройщик', 100, 1500.00, '2024-02-16', '2024-04-30');
GO

-- Вставка трудозатрат
DECLARE @assignment1 INT = 1;
DECLARE @assignment2 INT = 2;
DECLARE @assignment3 INT = 3;

INSERT INTO Time_entry (assignment_id, work_date, hours, comment) VALUES
(@assignment2, '2024-01-20', 8, 'Разработка компонентов интерфейса'),
(@assignment2, '2024-01-21', 7.5, 'Интеграция с API'),
(@assignment3, '2024-02-05', 8, 'Создание REST API'),
(@assignment3, '2024-02-06', 6, 'Настройка базы данных');
GO

