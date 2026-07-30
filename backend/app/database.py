"""Conexión a PostgreSQL con SQLAlchemy."""
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Se puede cambiar sin tocar el código, definiendo la variable de entorno
# DATABASE_URL, por ejemplo:
#   export DATABASE_URL=postgresql+psycopg://usuario:clave@localhost:5432/tienda_informatica
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/tienda_informatica",
)

# `pool_pre_ping` verifica que la conexión siga viva antes de usarla y la
# reemplaza si se cortó. Hace falta porque al volver a ejecutar el script SQL
# se recrea la base y las conexiones que quedaron guardadas dejan de servir:
# sin esto, el primer pedido después de recargar la base falla con un error 500.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    pass


def get_db():
    """Abre una sesión por request y la cierra al terminar."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
