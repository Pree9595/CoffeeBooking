CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    booking_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    pax INTEGER NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'Booked',
    created_at TIMESTAMPTZ DEFAULT now()
);
