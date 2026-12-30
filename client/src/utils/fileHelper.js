import toast from 'react-hot-toast';

export const MAX_FIRESTORE_FILE_BYTES = 700 * 1024; // ~700 KB safe under 1 MiB Firestore doc limit

export function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(file);
  });
}

export function hasDownloadableAttachment(material) {
  return Boolean(material?.file_data || material?.file_url);
}

export function downloadMaterialFile(material) {
  if (!material) return;
  const filename = material.file_name || 'handout.pdf';

  if (material.file_data) {
    const link = document.createElement('a');
    link.href = material.file_data;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Downloading ${filename}...`);
    return;
  }

  if (material.file_url) {
    const link = document.createElement('a');
    link.href = material.file_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Opening ${filename}...`);
    return;
  }

  toast.error('No PDF or document file attached to this handout yet.');
}

export async function openMaterialFile(material) {
  if (!material) return;

  if (material.file_data) {
    try {
      const res = await fetch(material.file_data);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      return;
    } catch {
      downloadMaterialFile(material);
      return;
    }
  }

  if (material.file_url) {
    window.open(material.file_url, '_blank', 'noopener,noreferrer');
    return;
  }

  toast.error('No PDF or document file attached to this handout yet.');
}
