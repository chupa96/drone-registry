from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
from app.core.settings import system_config
from app.persistence.database_connector import EntityBase
from app.domain.tactical_entities import *

alembic_cfg = context.config
alembic_cfg.set_main_option('sqlalchemy.url', system_config.db_connection)

if alembic_cfg.config_file_name is not None:
    fileConfig(alembic_cfg.config_file_name)

target_metadata_objects = EntityBase.metadata

def execute_migrations_offline():
    url_connection = alembic_cfg.get_main_option("sqlalchemy.url")
    context.configure(url=url_connection, target_metadata=target_metadata_objects, literal_binds=True, dialect_opts={"paramstyle": "named"})
    with context.begin_transaction():
        context.run_migrations()

def execute_migrations_online():
    connectable_engine = engine_from_config(alembic_cfg.get_section(alembic_cfg.config_ini_section), prefix="sqlalchemy.", poolclass=pool.NullPool)
    with connectable_engine.connect() as active_connection:
        context.configure(connection=active_connection, target_metadata=target_metadata_objects)
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    execute_migrations_offline()
else:
    execute_migrations_online()
