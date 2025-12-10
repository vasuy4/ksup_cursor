-- Создание базы данных КСУП
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'KSUP_DB')
BEGIN
    CREATE DATABASE KSUP_DB;
END
GO

USE KSUP_DB;
GO

-- Таблица сотрудников
IF OBJECT_ID('Employee', 'U') IS NOT NULL DROP TABLE Employee;
CREATE TABLE Employee (
   employee_id          INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   fio                  VARCHAR(100)         NOT NULL,
   email                VARCHAR(100)         NOT NULL UNIQUE,
   phone                VARCHAR(11)          NOT NULL,
   hire_date            DATETIME             NOT NULL,
   active               BIT                  NOT NULL DEFAULT 1,
   role                 VARCHAR(50)          NOT NULL DEFAULT 'Исполнитель', -- Руководитель/PM/Исполнитель
   password_hash        VARCHAR(255)         NOT NULL
);

-- Таблица статусов задач
IF OBJECT_ID('Status', 'U') IS NOT NULL DROP TABLE Status;
CREATE TABLE Status (
   status_id            INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   name                 VARCHAR(100)         NOT NULL UNIQUE
);

-- Таблица отчётов
IF OBJECT_ID('Report', 'U') IS NOT NULL DROP TABLE Report;
CREATE TABLE Report (
   report_id            INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   report_type          VARCHAR(100)         NOT NULL,
   period_start         DATETIME             NOT NULL,
   period_end           DATETIME             NOT NULL,
   created_at           DATETIME             NOT NULL DEFAULT GETDATE(),
   file_url             VARCHAR(2048)        NOT NULL
);

-- Таблица проектов
IF OBJECT_ID('Project', 'U') IS NOT NULL DROP TABLE Project;
CREATE TABLE Project (
   project_id           INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   report_id            INT                  NULL,
   name                 VARCHAR(100)         NOT NULL,
   description          VARCHAR(1024)        NOT NULL,
   budget_plan          DECIMAL(18,2)        NOT NULL,
   budget_fact          DECIMAL(18,2)        NOT NULL DEFAULT 0,
   start_plan           DATETIME             NOT NULL,
   end_plan             DATETIME             NOT NULL,
   start_actual         DATETIME             NULL,
   end_actual           DATETIME             NULL,
   priority             INT                  NOT NULL DEFAULT 1,
   is_archived          BIT                  NOT NULL DEFAULT 0,
   FOREIGN KEY (report_id) REFERENCES Report(report_id)
);

-- Таблица задач
IF OBJECT_ID('Task', 'U') IS NOT NULL DROP TABLE Task;
CREATE TABLE Task (
   task_id              INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   project_id           INT                  NULL,
   status_id            INT                  NULL,
   name                 VARCHAR(100)         NOT NULL,
   description          VARCHAR(1024)        NOT NULL,
   priority             INT                  NOT NULL DEFAULT 1,
   start_plan           DATETIME             NOT NULL,
   end_plan             DATETIME             NOT NULL,
   effort_plan          FLOAT                NOT NULL,
   start_actual         DATETIME             NULL,
   end_actual           DATETIME             NULL,
   FOREIGN KEY (project_id) REFERENCES Project(project_id),
   FOREIGN KEY (status_id) REFERENCES Status(status_id)
);

-- Таблица назначений сотрудников на задачи
IF OBJECT_ID('Assignment', 'U') IS NOT NULL DROP TABLE Assignment;
CREATE TABLE Assignment (
   assignment_id        INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   employee_id          INT                  NULL,
   task_id              INT                  NULL,
   role_on_task         VARCHAR(100)         NOT NULL,
   allocation_pct       INT                  NOT NULL,
   hourly_rate          DECIMAL(18,2)        NOT NULL,
   date_from            DATETIME             NOT NULL,
   date_to              DATETIME             NOT NULL,
   FOREIGN KEY (employee_id) REFERENCES Employee(employee_id),
   FOREIGN KEY (task_id) REFERENCES Task(task_id)
);

-- Таблица учёта трудозатрат
IF OBJECT_ID('Time_entry', 'U') IS NOT NULL DROP TABLE Time_entry;
CREATE TABLE Time_entry (
   time_entry_id        INT                  NOT NULL PRIMARY KEY IDENTITY(1,1),
   assignment_id        INT                  NULL,
   work_date            DATETIME             NOT NULL,
   hours                FLOAT                NOT NULL,
   comment              VARCHAR(1024)        NOT NULL,
   FOREIGN KEY (assignment_id) REFERENCES Assignment(assignment_id)
);

GO

