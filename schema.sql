-- Nistula unified messaging PostgreSQL schema.
-- Design goal: one guest profile can own many channel conversations, messages,
-- reservations, and AI decisions without duplicating the guest per source.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  primary_source TEXT NOT NULL DEFAULT 'direct',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_guests_phone ON guests(phone);

CREATE TABLE properties (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  bedroom_count INTEGER NOT NULL,
  max_guests INTEGER NOT NULL,
  base_rate_inr INTEGER NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_ref TEXT UNIQUE NOT NULL,
  guest_id UUID NOT NULL REFERENCES guests(id),
  property_id TEXT NOT NULL REFERENCES properties(id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guest_count INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  total_amount_inr INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_reservations_guest ON reservations(guest_id);
CREATE INDEX idx_reservations_property_dates ON reservations(property_id, check_in, check_out);

CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_id UUID NOT NULL REFERENCES guests(id),
  reservation_id UUID REFERENCES reservations(id),
  property_id TEXT REFERENCES properties(id),
  source TEXT NOT NULL CHECK (source IN ('whatsapp', 'booking_com', 'airbnb', 'instagram', 'direct')),
  external_thread_id TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_conversations_guest ON conversations(guest_id);
CREATE INDEX idx_conversations_reservation ON conversations(reservation_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE UNIQUE INDEX idx_conversations_external_source ON conversations(source, external_thread_id) WHERE external_thread_id IS NOT NULL;

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id),
  direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  source TEXT NOT NULL CHECK (source IN ('whatsapp', 'booking_com', 'airbnb', 'instagram', 'direct')),
  query_type TEXT CHECK (query_type IN ('pre_sales_availability', 'pre_sales_pricing', 'post_sales_checkin', 'special_request', 'complaint', 'general_enquiry')),
  message_text TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL,
  ai_status TEXT NOT NULL DEFAULT 'not_drafted' CHECK (ai_status IN ('not_drafted', 'ai_drafted', 'agent_edited', 'auto_sent', 'escalated')),
  ai_confidence_score NUMERIC(4,3),
  ai_action TEXT CHECK (ai_action IN ('auto_send', 'agent_review', 'escalate')),
  ai_drafted_reply TEXT,
  agent_edited_reply TEXT,
  auto_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_conversation_received ON messages(conversation_id, received_at DESC);
CREATE INDEX idx_messages_query_type ON messages(query_type);
CREATE INDEX idx_messages_ai_action ON messages(ai_action);

CREATE TABLE ai_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID NOT NULL REFERENCES messages(id),
  model TEXT NOT NULL,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  confidence_score NUMERIC(4,3) NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('auto_send', 'agent_review', 'escalate')),
  latency_ms INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_logs_message ON ai_logs(message_id);

-- Hardest design decision:
-- I kept reservations optional on conversations because many pre-sales messages
-- arrive before a booking exists, while post-sales conversations should link to
-- an actual reservation. This preserves a single conversation/message model
-- across the guest lifecycle without inventing fake reservation rows.
