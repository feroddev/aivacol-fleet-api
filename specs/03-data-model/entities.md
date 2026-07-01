# Entities

## users
- id: uuid primary key
- nickname: varchar, unique
- name: varchar
- email: varchar, unique
- password_hash: varchar
- created_at: datetime
- updated_at: datetime

## brands
- id: uuid primary key
- name: varchar, unique
- created_at: datetime
- updated_at: datetime
- deleted_at: datetime nullable
- created_by: uuid foreign key users.id

## models
- id: uuid primary key
- name: varchar
- brand_id: uuid nullable foreign key brands.id
- created_at: datetime
- updated_at: datetime
- deleted_at: datetime nullable
- created_by: uuid foreign key users.id

## vehicles
- id: uuid primary key
- license_plate: varchar, unique
- chassis: varchar, unique
- renavam: varchar, unique
- year: int
- model_id: uuid foreign key models.id
- created_at: datetime
- updated_at: datetime
- deleted_at: datetime nullable
- created_by: uuid foreign key users.id
