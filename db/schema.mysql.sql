create table if not exists Agent (
  id varchar(36) primary key,
  email varchar(255) not null unique,
  name varchar(255) null,
  passwordHash varchar(255) not null,
  createdAt datetime not null default current_timestamp,
  updatedAt datetime not null default current_timestamp on update current_timestamp
);

create table if not exists Client (
  id varchar(36) primary key,
  name varchar(255) not null,
  phone varchar(80) null,
  email varchar(255) null,
  trustLevel enum('HIGH', 'MEDIUM', 'LOW') not null default 'MEDIUM',
  notes text null,
  agentId varchar(36) not null,
  createdAt datetime not null default current_timestamp,
  updatedAt datetime not null default current_timestamp on update current_timestamp,
  constraint fk_client_agent foreign key (agentId) references Agent(id) on delete cascade,
  index idx_client_agent_created (agentId, createdAt)
);

create table if not exists Policy (
  id varchar(36) primary key,
  clientId varchar(36) not null,
  type enum('LIFE', 'HEALTH', 'VEHICLE', 'PROPERTY', 'OTHER') not null,
  premium decimal(12, 2) not null,
  startDate datetime not null,
  expiryDate datetime not null,
  status enum('ACTIVE', 'EXPIRED', 'CANCELLED', 'PENDING') not null default 'ACTIVE',
  notes text null,
  createdAt datetime not null default current_timestamp,
  updatedAt datetime not null default current_timestamp on update current_timestamp,
  constraint fk_policy_client foreign key (clientId) references Client(id) on delete cascade,
  index idx_policy_client_expiry (clientId, expiryDate),
  index idx_policy_status_expiry (status, expiryDate)
);

create table if not exists Interaction (
  id varchar(36) primary key,
  clientId varchar(36) not null,
  agentId varchar(36) not null,
  channel enum('PHONE', 'MEETING', 'MESSAGE', 'EMAIL') not null,
  notes text not null,
  createdAt datetime not null default current_timestamp,
  updatedAt datetime not null default current_timestamp on update current_timestamp,
  constraint fk_interaction_client foreign key (clientId) references Client(id) on delete cascade,
  constraint fk_interaction_agent foreign key (agentId) references Agent(id) on delete cascade,
  index idx_interaction_client_created (clientId, createdAt)
);

create table if not exists Task (
  id varchar(36) primary key,
  clientId varchar(36) not null,
  agentId varchar(36) not null,
  type enum('FOLLOW_UP', 'RENEWAL_REMINDER', 'BIRTHDAY', 'CLAIM_FOLLOW_UP', 'OTHER') not null,
  status enum('PENDING', 'DONE') not null default 'PENDING',
  dueDate datetime not null,
  note text null,
  createdAt datetime not null default current_timestamp,
  updatedAt datetime not null default current_timestamp on update current_timestamp,
  constraint fk_task_client foreign key (clientId) references Client(id) on delete cascade,
  constraint fk_task_agent foreign key (agentId) references Agent(id) on delete cascade,
  index idx_task_agent_status_due (agentId, status, dueDate),
  index idx_task_client (clientId)
);
