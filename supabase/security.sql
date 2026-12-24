-- Only real photos, up to 10 MB, can be uploaded. Safe to run more than once.
update storage.buckets set file_size_limit = 10485760, allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'products';
