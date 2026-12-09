"""initial tables

Revision ID: 0001
Revises: 
Create Date: 2026-10-20 05:32:13.557218
"""
from typing import Sequence, Union

import sqlalchemy as sa
import sqlmodel
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = '0001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table('brokers',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('slug', sqlmodel.sql.sqltypes.AutoString(length=80), nullable=False),
    sa.Column('name', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('website_url', sqlmodel.sql.sqltypes.AutoString(length=500), nullable=False),
    sa.Column('affiliate_ib_link', sqlmodel.sql.sqltypes.AutoString(length=1000), nullable=True),
    sa.Column('logo_path', sqlmodel.sql.sqltypes.AutoString(length=300), nullable=False),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('is_partner', sa.Boolean(), nullable=False),
    sa.Column('is_sample', sa.Boolean(), nullable=False),
    sa.Column('sort_order', sa.Integer(), nullable=False),
    sa.Column('rating', sa.Float(), nullable=True),
    sa.Column('tagline', sqlmodel.sql.sqltypes.AutoString(length=240), nullable=False),
    sa.Column('founded_year', sa.Integer(), nullable=True),
    sa.Column('headquarters', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('regulators', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('min_deposit_usd', sa.Float(), nullable=True),
    sa.Column('max_leverage', sqlmodel.sql.sqltypes.AutoString(length=60), nullable=False),
    sa.Column('spread_eurusd_pips', sa.Float(), nullable=True),
    sa.Column('commission', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('deposit_fee', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('withdrawal_fee', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('inactivity_fee', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('withdrawal_speed', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('welcome_bonus', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('platforms', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('instruments', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('deposit_methods', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('summary', sa.Text(), nullable=False),
    sa.Column('verdict', sa.Text(), nullable=False),
    sa.Column('pros', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('cons', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('red_flags', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('faq', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('reviewer_name', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('reviewed_on', sa.Date(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.Column('updated_at', sa.DateTime(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_brokers_is_active'), 'brokers', ['is_active'], unique=False)
    op.create_index(op.f('ix_brokers_is_partner'), 'brokers', ['is_partner'], unique=False)
    op.create_index(op.f('ix_brokers_slug'), 'brokers', ['slug'], unique=True)
    op.create_table('cached_data',
    sa.Column('key', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('data', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('refreshed_at', sa.DateTime(), nullable=False),
    sa.PrimaryKeyConstraint('key')
    )
    op.create_table('leads',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('name', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('phone', sqlmodel.sql.sqltypes.AutoString(length=40), nullable=False),
    sa.Column('whatsapp', sqlmodel.sql.sqltypes.AutoString(length=40), nullable=False),
    sa.Column('telegram', sqlmodel.sql.sqltypes.AutoString(length=60), nullable=False),
    sa.Column('email', sqlmodel.sql.sqltypes.AutoString(length=254), nullable=False),
    sa.Column('country', sqlmodel.sql.sqltypes.AutoString(length=80), nullable=False),
    sa.Column('date_of_birth', sa.Date(), nullable=True),
    sa.Column('gender', sqlmodel.sql.sqltypes.AutoString(length=20), nullable=False),
    sa.Column('interests', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('preferred_contact', sqlmodel.sql.sqltypes.AutoString(length=20), nullable=False),
    sa.Column('message', sa.Text(), nullable=False),
    sa.Column('consent', sa.Boolean(), nullable=False),
    sa.Column('source', sqlmodel.sql.sqltypes.AutoString(length=60), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.Column('sheet_synced_at', sa.DateTime(), nullable=True),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_leads_created_at'), 'leads', ['created_at'], unique=False)
    op.create_table('news_items',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('fingerprint', sqlmodel.sql.sqltypes.AutoString(length=64), nullable=False),
    sa.Column('category', sqlmodel.sql.sqltypes.AutoString(length=20), nullable=False),
    sa.Column('headline', sqlmodel.sql.sqltypes.AutoString(length=500), nullable=False),
    sa.Column('summary', sa.Text(), nullable=False),
    sa.Column('url', sqlmodel.sql.sqltypes.AutoString(length=1000), nullable=False),
    sa.Column('source', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('provider', sqlmodel.sql.sqltypes.AutoString(length=30), nullable=False),
    sa.Column('image_url', sqlmodel.sql.sqltypes.AutoString(length=1000), nullable=False),
    sa.Column('published_at', sa.DateTime(), nullable=False),
    sa.Column('fetched_at', sa.DateTime(), nullable=False),
    sa.Column('sentiment_score', sa.Float(), nullable=True),
    sa.Column('sentiment_label', sqlmodel.sql.sqltypes.AutoString(length=20), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_news_items_category'), 'news_items', ['category'], unique=False)
    op.create_index(op.f('ix_news_items_fingerprint'), 'news_items', ['fingerprint'], unique=True)
    op.create_index(op.f('ix_news_items_published_at'), 'news_items', ['published_at'], unique=False)
    op.create_table('trustpilot_profiles',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('domain', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('display_name', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('trust_score', sa.Float(), nullable=True),
    sa.Column('review_count', sa.Integer(), nullable=True),
    sa.Column('profile_url', sqlmodel.sql.sqltypes.AutoString(length=500), nullable=False),
    sa.Column('fetched_at', sa.DateTime(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_trustpilot_profiles_domain'), 'trustpilot_profiles', ['domain'], unique=True)
    op.create_table('users',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('email', sqlmodel.sql.sqltypes.AutoString(length=254), nullable=False),
    sa.Column('password_hash', sqlmodel.sql.sqltypes.AutoString(length=300), nullable=False),
    sa.Column('is_admin', sa.Boolean(), nullable=False),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('source', sqlmodel.sql.sqltypes.AutoString(length=60), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.Column('last_login_at', sa.DateTime(), nullable=True),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)
    op.create_table('bonus_listings',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('external_id', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=True),
    sa.Column('broker_id', sa.Integer(), nullable=True),
    sa.Column('broker_name', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('bonus_type', sqlmodel.sql.sqltypes.AutoString(length=30), nullable=False),
    sa.Column('headline', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
    sa.Column('summary', sa.Text(), nullable=False),
    sa.Column('terms', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('source_url', sqlmodel.sql.sqltypes.AutoString(length=1000), nullable=False),
    sa.Column('expires_on', sa.Date(), nullable=True),
    sa.Column('last_verified_on', sa.Date(), nullable=True),
    sa.Column('source', sqlmodel.sql.sqltypes.AutoString(length=20), nullable=False),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('is_sample', sa.Boolean(), nullable=False),
    sa.Column('sort_order', sa.Integer(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.Column('updated_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['broker_id'], ['brokers.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_bonus_listings_broker_id'), 'bonus_listings', ['broker_id'], unique=False)
    op.create_index(op.f('ix_bonus_listings_external_id'), 'bonus_listings', ['external_id'], unique=True)
    op.create_index(op.f('ix_bonus_listings_is_active'), 'bonus_listings', ['is_active'], unique=False)
    op.create_table('broker_clicks',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('broker_id', sa.Integer(), nullable=False),
    sa.Column('source', sqlmodel.sql.sqltypes.AutoString(length=40), nullable=False),
    sa.Column('clicked_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['broker_id'], ['brokers.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_broker_clicks_broker_id'), 'broker_clicks', ['broker_id'], unique=False)
    op.create_index(op.f('ix_broker_clicks_clicked_at'), 'broker_clicks', ['clicked_at'], unique=False)
    op.create_table('trustpilot_reviews',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('profile_id', sa.Integer(), nullable=False),
    sa.Column('external_id', sqlmodel.sql.sqltypes.AutoString(length=120), nullable=False),
    sa.Column('rating', sa.Integer(), nullable=True),
    sa.Column('title', sqlmodel.sql.sqltypes.AutoString(length=300), nullable=False),
    sa.Column('body', sa.Text(), nullable=False),
    sa.Column('reviewed_at', sa.DateTime(), nullable=True),
    sa.Column('fetched_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['profile_id'], ['trustpilot_profiles.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_trustpilot_reviews_external_id'), 'trustpilot_reviews', ['external_id'], unique=False)
    op.create_index(op.f('ix_trustpilot_reviews_profile_id'), 'trustpilot_reviews', ['profile_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_trustpilot_reviews_profile_id'), table_name='trustpilot_reviews')
    op.drop_index(op.f('ix_trustpilot_reviews_external_id'), table_name='trustpilot_reviews')
    op.drop_table('trustpilot_reviews')
    op.drop_index(op.f('ix_broker_clicks_clicked_at'), table_name='broker_clicks')
    op.drop_index(op.f('ix_broker_clicks_broker_id'), table_name='broker_clicks')
    op.drop_table('broker_clicks')
    op.drop_index(op.f('ix_bonus_listings_is_active'), table_name='bonus_listings')
    op.drop_index(op.f('ix_bonus_listings_external_id'), table_name='bonus_listings')
    op.drop_index(op.f('ix_bonus_listings_broker_id'), table_name='bonus_listings')
    op.drop_table('bonus_listings')
    op.drop_index(op.f('ix_users_email'), table_name='users')
    op.drop_table('users')
    op.drop_index(op.f('ix_trustpilot_profiles_domain'), table_name='trustpilot_profiles')
    op.drop_table('trustpilot_profiles')
    op.drop_index(op.f('ix_news_items_published_at'), table_name='news_items')
    op.drop_index(op.f('ix_news_items_fingerprint'), table_name='news_items')
    op.drop_index(op.f('ix_news_items_category'), table_name='news_items')
    op.drop_table('news_items')
    op.drop_index(op.f('ix_leads_created_at'), table_name='leads')
    op.drop_table('leads')
    op.drop_table('cached_data')
    op.drop_index(op.f('ix_brokers_slug'), table_name='brokers')
    op.drop_index(op.f('ix_brokers_is_partner'), table_name='brokers')
    op.drop_index(op.f('ix_brokers_is_active'), table_name='brokers')
    op.drop_table('brokers')
