SELECT COUNT(*) as comment_attachments FROM comment_media;

SELECT COUNT(*) as manual_comment_status_changes 
FROM comment_status_changes 
WHERE reason = 'manual';
