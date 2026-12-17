"""Follow-up logs for the TableDine page (/qr)

Revision ID: 0002_followup_logs
Revises: 0001_initial_schema
Create Date: 2026-12-15 18:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '0002_followup_logs'
down_revision = '0001_initial_schema'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # The API also creates missing tables when it starts, so this one may already be there.
    if sa.inspect(op.get_bind()).has_table('followup_logs'):
        return

    op.create_table(
        'followup_logs',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('client_name', sa.String(length=255), nullable=False),
        sa.Column('client_type', sa.String(length=30), nullable=True),
        sa.Column('address', sa.String(length=500), nullable=True),
        sa.Column('phone', sa.String(length=50), nullable=True),
        sa.Column('contact_role', sa.String(length=20), nullable=True),
        sa.Column('notes', sa.Text(), nullable=False),
        sa.Column('log_date', sa.Date(), nullable=False),
        sa.Column('next_followup_date', sa.Date(), nullable=True),
        sa.Column('setup_date', sa.Date(), nullable=True),
        sa.Column('next_action', sa.String(length=30), nullable=False),
        sa.Column('status', sa.String(length=20), nullable=False),
        sa.Column('created_by_name', sa.String(length=255), nullable=False),
        sa.Column('created_by_email', sa.String(length=255), nullable=False),
        sa.Column('assigned_to_name', sa.String(length=255), nullable=True),
        sa.Column('assigned_to_email', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id', name='pk_followup_logs'),
    )
    op.create_index('ix_followup_logs_next_followup_date', 'followup_logs', ['next_followup_date'])
    op.create_index('ix_followup_logs_assigned_to_email', 'followup_logs', ['assigned_to_email'])
    op.create_index('ix_followup_logs_status', 'followup_logs', ['status'])


def downgrade() -> None:
    op.drop_table('followup_logs')
