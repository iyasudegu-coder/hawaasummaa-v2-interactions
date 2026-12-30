'use client';
import { useState } from "react";
import { uploadingImage, previewImage } from "@/services/storage";

export default function ImageUploading({userId, onImageUpload}) {
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleFileSelect = async (e)=>{
            const file=e.target.files?.[0];
            if (!file) return;

            //validate file type

       if(!file.type.startsWith('image/')){
       return;
       }

    //validate file size (max 5Mg)

    if(file.size > 5 * 1024 * 1024) {
        setError('image must be less than MG');
        return;
    }
    setError('');
    setUploading(true);

    //show preview

    const previewUrl=await previewImage(file);
    setPreview(previewUrl);

    //Upload to apprite
    const result = await uploadingImage(file, userId);

    if (result.success) {
        onImageUpload(result.imageURL, result.fileID);
    }else{
        setError(result.error);
        setPreview(null);
    }

    setUploading(false);
    };


    const clearImage = () =>{
        setPreview(null);
        onImageUpload('', '');

    };

    return (
        <div style={{marginTop: '15px'}}>
            <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>Add Image (Optional)</label>
            {!preview ? (
                <div>
                    <input type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={uploading}
                    style={{marginTop: ' 10px'}}
                    />
                    {uploading && <span>uploading...</span>}

                </div>
            ):(
                <div>
                    <img
                    src={preview}
                    alt="preview"
                    style={{maxWidth: '200px', maxHeight: '200px', marginBottom: '10px'}}
                    />
                    <div>
                        <button
                        type="button"
                        onClick={clearImage}
                        style={{padding:'5px 10px', backgroundColor: '#ff4444', color: 'white', border: 'none', cursor: 'pointer'}}

                        >
                        Remove Image 
                        </button>
                    </div>
                </div>
            )}
            {error && <div style={{color: 'red', fontSize: '12px', marginTop: '5px'}}>{error}</div>}
        </div>

    );
};