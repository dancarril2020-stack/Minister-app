// Holds the photo picked in a form until the form is saved.
import { useState } from 'react';
import { api } from '../services/apiClient';

/**
 * Returns a function that uploads the picked photo and gives back the name to save in the record.
 * It remembers the upload, so trying to save again does not store the same photo twice.
 */
export function usePhotoUpload(savedName?: string) {
  const [picked, setPicked] = useState<File>();
  const [uploaded, setUploaded] = useState<{ photo: File; photoName: string }>();

  const upload = async () => {
    if (!picked) return savedName;
    if (uploaded?.photo === picked) return uploaded.photoName;
    const { photoName } = await api.uploadPhoto(picked);
    setUploaded({ photo: picked, photoName });
    return photoName;
  };
  return { pickPhoto: setPicked, uploadPhoto: upload };
}
