export function parseAssignmentAttachment(description?: string | null) {
  if (!description) return { cleanDescription: '', attachment: null };
  
  const mdMatch = description.match(/Attachment:\s*\[(.*?)\]\((.*?)\)/i);
  if (mdMatch) {
    return {
      cleanDescription: description.replace(/Attachment:\s*\[(.*?)\]\((.*?)\)/i, '').trim(),
      attachment: { name: mdMatch[1], url: mdMatch[2] }
    };
  }

  const plainMatch = description.match(/Attachment:\s*(https?:\/\/[^\s]+)/i);
  if (plainMatch) {
    return {
      cleanDescription: description.replace(/Attachment:\s*(https?:\/\/[^\s]+)/i, '').trim(),
      attachment: { name: 'Reference Link', url: plainMatch[1] }
    };
  }

  return { cleanDescription: description, attachment: null };
}

