-- Update default site_settings contact email and phone number
UPDATE public.site_settings
SET
  contact_email = CASE
    WHEN contact_email IS NULL
      OR btrim(contact_email) = ''
      OR lower(btrim(contact_email)) IN (
        'desk@telanganacoverage.in',
        'contact@telanganacoverage.in'
      )
    THEN 'telanganacoverage.in@gmail.com'
    ELSE contact_email
  END,
  contact_phone = CASE
    WHEN contact_phone IS NULL OR btrim(contact_phone) = ''
    THEN '+91 93902 62194'
    ELSE contact_phone
  END
WHERE id = 1;
