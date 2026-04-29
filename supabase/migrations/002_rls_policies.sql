-- ============================================================
-- Row Level Security Policies
-- Run AFTER 001_schema.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE professional_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE professional_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_module_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- ─── CATEGORIES (public read) ───────────────────────────

CREATE POLICY "Categories are publicly readable"
  ON categories FOR SELECT USING (true);

-- ─── PROFILES ───────────────────────────────────────────

CREATE POLICY "Users can read any profile"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ─── PROFESSIONAL PROFILES ──────────────────────────────

CREATE POLICY "Professional profiles are publicly readable"
  ON professional_profiles FOR SELECT USING (true);

CREATE POLICY "Pros can update own professional profile"
  ON professional_profiles FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Pros can insert own professional profile"
  ON professional_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ─── PROFESSIONAL AVAILABILITY ──────────────────────────

CREATE POLICY "Availability is publicly readable"
  ON professional_availability FOR SELECT USING (true);

CREATE POLICY "Pros can manage own availability"
  ON professional_availability FOR ALL USING (auth.uid() = professional_id)
  WITH CHECK (auth.uid() = professional_id);

-- ─── SERVICES ───────────────────────────────────────────

CREATE POLICY "Active services are publicly readable"
  ON services FOR SELECT USING (active = true);

CREATE POLICY "Pros can manage own services"
  ON services FOR ALL USING (auth.uid() = professional_id)
  WITH CHECK (auth.uid() = professional_id);

-- ─── PORTFOLIO ──────────────────────────────────────────

CREATE POLICY "Portfolio items are publicly readable"
  ON portfolio_items FOR SELECT USING (true);

CREATE POLICY "Pros can manage own portfolio"
  ON portfolio_items FOR ALL USING (auth.uid() = professional_id)
  WITH CHECK (auth.uid() = professional_id);

-- ─── ADDRESSES ──────────────────────────────────────────

CREATE POLICY "Users can read own addresses"
  ON addresses FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own addresses"
  ON addresses FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── ORDERS ─────────────────────────────────────────────

CREATE POLICY "Clients can read own orders"
  ON orders FOR SELECT USING (auth.uid() = client_id);

CREATE POLICY "Pros can read assigned orders"
  ON orders FOR SELECT USING (auth.uid() = professional_id);

CREATE POLICY "Clients can create orders"
  ON orders FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Participants can update orders"
  ON orders FOR UPDATE USING (
    auth.uid() = client_id OR auth.uid() = professional_id
  );

-- ─── ORDER TIMELINE ─────────────────────────────────────

CREATE POLICY "Order participants can read timeline"
  ON order_timeline FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_timeline.order_id
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

CREATE POLICY "System can insert timeline entries"
  ON order_timeline FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_timeline.order_id
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

-- ─── REVIEWS ────────────────────────────────────────────

CREATE POLICY "Reviews are publicly readable"
  ON reviews FOR SELECT USING (true);

CREATE POLICY "Clients can create reviews for their orders"
  ON reviews FOR INSERT WITH CHECK (
    auth.uid() = client_id
    AND EXISTS (
      SELECT 1 FROM orders WHERE orders.id = reviews.order_id AND orders.client_id = auth.uid()
    )
  );

CREATE POLICY "Pros can respond to reviews"
  ON reviews FOR UPDATE USING (auth.uid() = professional_id)
  WITH CHECK (auth.uid() = professional_id);

-- ─── WALLET TRANSACTIONS ────────────────────────────────

CREATE POLICY "Users can read own transactions"
  ON wallet_transactions FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert transactions"
  ON wallet_transactions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ─── COUPONS ────────────────────────────────────────────

CREATE POLICY "Active coupons are publicly readable"
  ON coupons FOR SELECT USING (status = 'active' AND valid_until > now());

-- ─── NOTIFICATIONS ──────────────────────────────────────

CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── DISPUTES ───────────────────────────────────────────

CREATE POLICY "Participants can read disputes"
  ON disputes FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = disputes.order_id
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

CREATE POLICY "Participants can create disputes"
  ON disputes FOR INSERT WITH CHECK (auth.uid() = opened_by);

-- ─── CHAT MESSAGES ──────────────────────────────────────

CREATE POLICY "Order participants can read messages"
  ON chat_messages FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = chat_messages.order_id
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

CREATE POLICY "Order participants can send messages"
  ON chat_messages FOR INSERT WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = chat_messages.order_id
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

-- ─── COURSES (public read) ─────────────────────────────

CREATE POLICY "Active courses are publicly readable"
  ON courses FOR SELECT USING (active = true);

CREATE POLICY "Course modules are publicly readable"
  ON course_modules FOR SELECT USING (true);

-- ─── COURSE ENROLLMENTS ─────────────────────────────────

CREATE POLICY "Users can read own enrollments"
  ON course_enrollments FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can enroll in courses"
  ON course_enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own enrollment progress"
  ON course_enrollments FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage own module completions"
  ON course_module_completions FOR ALL USING (
    EXISTS (
      SELECT 1 FROM course_enrollments
      WHERE course_enrollments.id = course_module_completions.enrollment_id
      AND course_enrollments.user_id = auth.uid()
    )
  );

-- ─── PROMOTIONS ─────────────────────────────────────────

CREATE POLICY "Active promotions are publicly readable"
  ON promotions FOR SELECT USING (active = true AND valid_until > now());

CREATE POLICY "Pros can manage own promotions"
  ON promotions FOR ALL USING (auth.uid() = professional_id)
  WITH CHECK (auth.uid() = professional_id);

-- ─── PAYMENT METHODS ────────────────────────────────────

CREATE POLICY "Users can read own payment methods"
  ON payment_methods FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own payment methods"
  ON payment_methods FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
