UPDATE blogs
SET content = '<p>' || replace(replace(replace(replace(replace(replace(trim(content),
        char(13), ''),
        '&', '&amp;'),
        '<', '&lt;'),
        '>', '&gt;'),
        char(10) || char(10), '</p><p>'),
        char(10), '<br>') || '</p>'
WHERE content <> '' AND content NOT LIKE '<%';
