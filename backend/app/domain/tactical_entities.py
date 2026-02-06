"""
Тактичні сутності системи обліку БПЛА
Domain models with Ukrainian field names for military drone registry
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
from enum import Enum
from app.persistence.database_connector import EntityBase


class StatusBezpilotnyka(str, Enum):
    """Статус безпілотника"""
    AKTIVNYY = "активний"
    NA_REMONTI = "на_ремонті"
    ZNYSCHENYI = "знищений"
    VTRACHENYI = "втрачений"
    SPYSANYI = "списаний"
    REZERV = "резерв"


class TypBezpilotnyka(str, Enum):
    """Тип безпілотника"""
    FPV = "fpv"
    ROZVIDKA = "розвідка"
    KAMIKADZE = "камікадзе"
    UDARNYI = "ударний"
    RETRANSLYATOR = "ретранслятор"
    EW = "електронна_війна"


class RolKorystuvacha(str, Enum):
    """Роль користувача"""
    SUPER_ADMIN = "супер_адмін"
    KOMANDIR = "командир"
    OPERATOR = "оператор"
    SPOSTERIGACH = "спостерігач"


class StatusZapytu(str, Enum):
    """Статус запиту"""
    OCHIKUYE = "очікує"
    SKHVALENYI = "схвалений"
    VIDKHYLENYI = "відхилений"
    SKASOVANYI = "скасований"


class TypPodiyi(str, Enum):
    """Тип події"""
    STVORENNYA = "створення"
    ONOVLENNYA = "оновлення"
    PEREVEDENNYA = "переведення"
    SPYSANNYA = "списання"
    ZMINA_STATUSU = "зміна_статусу"
    PRISVOJENNYA = "призначення"
    POLIT = "політ"
    ZAVANTAZHENNYA = "завантаження"


class BoyovaOdynytsya(EntityBase):
    """Бойова одиниця (підрозділ)"""
    __tablename__ = "boyova_odynytsia"
    
    id = Column(Integer, primary_key=True, index=True)
    nazva = Column(String(255), nullable=False, unique=True)
    kodove_imya = Column(String(100), unique=True)
    batkivska_odynytsia_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=True)
    riven_iyerarkhiyi = Column(Integer, default=0)
    kontaktna_informatsiya = Column(Text, nullable=True)
    geografichne_rozmischennya = Column(String(500), nullable=True)
    aktyvna = Column(Boolean, default=True)
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    
    # Ключ шифрування на рівні підрозділу
    klyuch_shyfruvannya = Column(String(500), nullable=False)
    
    # Відношення
    batkivska_odynytsia = relationship("BoyovaOdynytsya", remote_side=[id], backref="pidlegli_pidrozdily")
    korystuvachi = relationship("Korystuvach", back_populates="pidrozdil")
    bezpilotnyky = relationship("Bezpilotnyk", back_populates="pidrozdil")
    inventar = relationship("InventarnyyOb'yekt", back_populates="pidrozdil")


class Korystuvach(EntityBase):
    """Користувач системи"""
    __tablename__ = "korystuvach"
    
    id = Column(Integer, primary_key=True, index=True)
    pozyvnyy = Column(String(100), unique=True, nullable=False, index=True)
    povne_imya = Column(String(255), nullable=True)
    khesh_parolyu = Column(String(500), nullable=False)
    rol = Column(SQLEnum(RolKorystuvacha), nullable=False)
    prioritet_roli = Column(Integer, default=10)
    
    pidrozdil_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=False)
    
    elektronna_poshta = Column(String(255), unique=True, nullable=True)
    telefon = Column(String(50), nullable=True)
    
    aktyvnyi = Column(Boolean, default=True)
    ostanniy_vkhid = Column(DateTime, nullable=True)
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    
    # Відношення
    pidrozdil = relationship("BoyovaOdynytsya", back_populates="korystuvachi")
    podiyi_stvoreni = relationship("PodiyaZhurnalu", back_populates="korystuvach")


class Bezpilotnyk(EntityBase):
    """Безпілотний літальний апарат"""
    __tablename__ = "bezpilotnyk"
    
    id = Column(Integer, primary_key=True, index=True)
    seriynyy_nomer = Column(String(255), unique=True, nullable=False, index=True)
    model = Column(String(255), nullable=False)
    vyrobnyk = Column(String(255), nullable=True)
    typ = Column(SQLEnum(TypBezpilotnyka), nullable=False)
    
    pidrozdil_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=False)
    vidpovidalnyi_korystuvach_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=True)
    
    status = Column(SQLEnum(StatusBezpilotnyka), default=StatusBezpilotnyka.AKTIVNYY, nullable=False)
    
    # Технічні характеристики
    maks_dalekist_km = Column(Float, nullable=True)
    maks_shvydkist_km_god = Column(Float, nullable=True)
    maks_vysota_m = Column(Float, nullable=True)
    vaga_kg = Column(Float, nullable=True)
    vantazhopidyomnist_kg = Column(Float, nullable=True)
    
    # Датування
    data_prydbannya = Column(DateTime, nullable=True)
    data_vvedenna_v_ekspluatatsiyu = Column(DateTime, nullable=True)
    data_ostannoho_oblotu = Column(DateTime, nullable=True)
    
    # Зашифровані примітки
    prymitky_zashyfrovani = Column(Text, nullable=True)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    data_onovlennya = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Відношення
    pidrozdil = relationship("BoyovaOdynytsya", back_populates="bezpilotnyky")
    vidpovidalnyi = relationship("Korystuvach")
    poloty = relationship("ZhurnalPolotiv", back_populates="bezpilotnyk")
    telemetriya = relationship("Telemetriya", back_populates="bezpilotnyk")
    zapyty_na_perevedennya = relationship("ZapytNaPerevedennya", foreign_keys="ZapytNaPerevedennya.bezpilotnyk_id", back_populates="bezpilotnyk")
    zapyty_na_spysannya = relationship("ZapytNaSpysannya", back_populates="bezpilotnyk")


class InventarnyyObyekt(EntityBase):
    """Інвентарний об'єкт (запчастини, боєприпаси тощо)"""
    __tablename__ = "inventarnyi_obyekt"
    
    id = Column(Integer, primary_key=True, index=True)
    nazva = Column(String(255), nullable=False)
    sku = Column(String(100), unique=True, nullable=True, index=True)
    kategoriya = Column(String(100), nullable=True)
    
    pidrozdil_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=False)
    
    kilkist = Column(Integer, default=0, nullable=False)
    odynytsya_vymiru = Column(String(50), nullable=True)
    
    minimalna_kilkist = Column(Integer, default=0)
    lokatsiya_zberigannya = Column(String(255), nullable=True)
    
    vartist_za_odynytsyu = Column(Float, nullable=True)
    
    prymitky_zashyfrovani = Column(Text, nullable=True)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    data_onovlennya = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Відношення
    pidrozdil = relationship("BoyovaOdynytsya", back_populates="inventar")


class ZhurnalPolotiv(EntityBase):
    """Журнал польотів"""
    __tablename__ = "zhurnal_polotiv"
    
    id = Column(Integer, primary_key=True, index=True)
    bezpilotnyk_id = Column(Integer, ForeignKey("bezpilotnyk.id"), nullable=False)
    pilot_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=False)
    
    data_pochatok = Column(DateTime, nullable=False)
    data_zavershennya = Column(DateTime, nullable=True)
    
    tryvalost_khvylyn = Column(Integer, nullable=True)
    
    meta_polotu = Column(String(255), nullable=True)
    rezultat = Column(String(255), nullable=True)
    
    # Географічні дані
    pochatk_lat = Column(Float, nullable=True)
    pochatk_lon = Column(Float, nullable=True)
    kinets_lat = Column(Float, nullable=True)
    kinets_lon = Column(Float, nullable=True)
    
    # Зашифровані примітки місії
    prymitky_misiyi_zashyfrovani = Column(Text, nullable=True)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    
    # Відношення
    bezpilotnyk = relationship("Bezpilotnyk", back_populates="poloty")
    pilot = relationship("Korystuvach")


class Telemetriya(EntityBase):
    """Телеметричні дані"""
    __tablename__ = "telemetriya"
    
    id = Column(Integer, primary_key=True, index=True)
    bezpilotnyk_id = Column(Integer, ForeignKey("bezpilotnyk.id"), nullable=False)
    polit_id = Column(Integer, ForeignKey("zhurnal_polotiv.id"), nullable=True)
    
    data_zavantazhennya = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Посилання на файл у MinIO
    shlakh_do_faylu = Column(String(500), nullable=False)
    rozmir_bayty = Column(Integer, nullable=True)
    typ_faylu = Column(String(50), nullable=True)
    
    # Метадані
    trivalist_seansu_sek = Column(Integer, nullable=True)
    kilkist_tochok_danykh = Column(Integer, nullable=True)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    
    # Відношення
    bezpilotnyk = relationship("Bezpilotnyk", back_populates="telemetriya")
    polit = relationship("ZhurnalPolotiv")


class ZapytNaPerevedennya(EntityBase):
    """Запит на переведення БПЛА"""
    __tablename__ = "zapyt_na_perevedennya"
    
    id = Column(Integer, primary_key=True, index=True)
    bezpilotnyk_id = Column(Integer, ForeignKey("bezpilotnyk.id"), nullable=False)
    
    z_pidrozdilu_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=False)
    do_pidrozdilu_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=False)
    
    iniciator_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=False)
    
    status = Column(SQLEnum(StatusZapytu), default=StatusZapytu.OCHIKUYE, nullable=False)
    
    prychyna = Column(Text, nullable=True)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    data_rozhlyadu = Column(DateTime, nullable=True)
    
    rozglyanuvach_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=True)
    komentari_rozglyadu = Column(Text, nullable=True)
    
    # Відношення
    bezpilotnyk = relationship("Bezpilotnyk", foreign_keys=[bezpilotnyk_id], back_populates="zapyty_na_perevedennya")
    z_pidrozdilu = relationship("BoyovaOdynytsya", foreign_keys=[z_pidrozdilu_id])
    do_pidrozdilu = relationship("BoyovaOdynytsya", foreign_keys=[do_pidrozdilu_id])
    iniciator = relationship("Korystuvach", foreign_keys=[iniciator_id])
    rozglyanuvach = relationship("Korystuvach", foreign_keys=[rozglyanuvach_id])


class ZapytNaSpysannya(EntityBase):
    """Запит на списання БПЛА"""
    __tablename__ = "zapyt_na_spysannya"
    
    id = Column(Integer, primary_key=True, index=True)
    bezpilotnyk_id = Column(Integer, ForeignKey("bezpilotnyk.id"), nullable=False)
    
    iniciator_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=False)
    
    status = Column(SQLEnum(StatusZapytu), default=StatusZapytu.OCHIKUYE, nullable=False)
    
    prychyna_spysannya = Column(Text, nullable=False)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    data_rozhlyadu = Column(DateTime, nullable=True)
    
    rozglyanuvach_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=True)
    komentari_rozglyadu = Column(Text, nullable=True)
    
    # Відношення
    bezpilotnyk = relationship("Bezpilotnyk", back_populates="zapyty_na_spysannya")
    iniciator = relationship("Korystuvach", foreign_keys=[iniciator_id])
    rozglyanuvach = relationship("Korystuvach", foreign_keys=[rozglyanuvach_id])


class FunktsionalnyPrapor(EntityBase):
    """Функціональний прапор (feature flag)"""
    __tablename__ = "funktsionalny_prapor"
    
    id = Column(Integer, primary_key=True, index=True)
    klyuch = Column(String(100), unique=True, nullable=False, index=True)
    nazva = Column(String(255), nullable=False)
    opys = Column(Text, nullable=True)
    
    uvimknenyi = Column(Boolean, default=False, nullable=False)
    
    data_stvorennya = Column(DateTime, default=datetime.utcnow)
    data_onovlennya = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class PodiyaZhurnalu(EntityBase):
    """Подія журналу (audit log з хеш-ланцюгом)"""
    __tablename__ = "podiya_zhurnalu"
    
    id = Column(Integer, primary_key=True, index=True)
    
    typ_podiyi = Column(SQLEnum(TypPodiyi), nullable=False)
    
    korystuvach_id = Column(Integer, ForeignKey("korystuvach.id"), nullable=True)
    pidrozdil_id = Column(Integer, ForeignKey("boyova_odynytsia.id"), nullable=True)
    
    # ID сутності до якої відноситься подія
    sutpist_typ = Column(String(100), nullable=True)
    sutnist_id = Column(Integer, nullable=True)
    
    # Дані події (JSON як текст)
    dani_podiyi = Column(Text, nullable=False)
    
    # Хеш-ланцюг для виявлення підробок
    khesh_podiyi = Column(String(64), nullable=False, index=True)
    poperedniy_khesh = Column(String(64), nullable=True)
    
    chasova_mitka = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    
    # Відношення
    korystuvach = relationship("Korystuvach", back_populates="podiyi_stvoreni")
    pidrozdil = relationship("BoyovaOdynytsya")


class OtsinkuRyzyka(EntityBase):
    """Оцінка ризику"""
    __tablename__ = "otsinka_ryzyka"
    
    id = Column(Integer, primary_key=True, index=True)
    
    sutpist_typ = Column(String(100), nullable=False)
    sutnist_id = Column(Integer, nullable=False)
    
    bal_ryzyka = Column(Float, nullable=False)
    kategoriyi_ryzyka = Column(Text, nullable=True)
    
    faktor_chastoty_vtrat = Column(Float, default=0.0)
    faktor_tryvalosti_ekspluatatsiyi = Column(Float, default=0.0)
    faktor_intensyvnosti_vykorystannya = Column(Float, default=0.0)
    faktor_umov_zastosannya = Column(Float, default=0.0)
    
    data_obchyslennya = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Рекомендації
    rekomendatsiyi = Column(Text, nullable=True)
