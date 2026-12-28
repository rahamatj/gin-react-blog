UPDATE blogs
SET content = replace(replace(replace(replace(replace(replace(replace(content,
        '</p><p>', char(10) || char(10)),
        '<br>', char(10)),
        '<p>', ''),
        '</p>', ''),
        '&lt;', '<'),
        '&gt;', '>'),
        '&amp;', '&')
WHERE content LIKE '<p>%';
