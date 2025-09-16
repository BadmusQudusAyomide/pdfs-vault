import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Upload,
  X,
  FileText,
  Folder,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/toast";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Folder {
  id: string;
  name: string;
  userId: string;
  createdAt: any;
}

interface UploadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  folders: Folder[];
}

export const UploadDialog: React.FC<UploadDialogProps> = ({
  isOpen,
  onClose,
  folders,
}) => {
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    [key: string]: number;
  }>({});
  const [selectedFolder, setSelectedFolder] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const pdfFiles = selectedFiles.filter(
      (file) => file.type === "application/pdf"
    );
    setFiles((prev) => [...prev, ...pdfFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!currentUser || files.length === 0) return;

    setUploading(true);
    const uploadPromises = files.map(async (file, index) => {
      try {
        setUploadProgress((prev) => ({ ...prev, [index]: 0 }));

        // Upload to Cloudinary
        const { secure_url, public_id } = await uploadToCloudinary(file);

        setUploadProgress((prev) => ({ ...prev, [index]: 100 }));

        // Save to Firestore
        await addDoc(collection(db, "files"), {
          name: file.name,
          size: file.size,
          uploadedAt: new Date(),
          folderId: selectedFolder || null,
          cloudinaryUrl: secure_url,
          publicId: public_id,
          userId: currentUser.uid,
        });

        return { success: true, file: file.name };
      } catch (error) {
        console.error("Upload failed for", file.name, error);
        return { success: false, file: file.name, error };
      }
    });

    try {
      const results = await Promise.all(uploadPromises);
      const successful = results.filter((r) => r.success).length;
      const failed = results.filter((r) => !r.success).length;

      if (successful > 0) {
        addToast({
          title: "Upload Successful",
          description: `Successfully uploaded ${successful} file(s)${
            failed > 0 ? `, ${failed} failed` : ""
          }`,
          type: "success",
        });
        setFiles([]);
        setUploadProgress({});
        onClose();
      } else {
        addToast({
          title: "Upload Failed",
          description: "Upload failed. Please try again.",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      addToast({
        title: "Upload Failed",
        description: "Upload failed. Please try again.",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const droppedFiles = Array.from(event.dataTransfer.files);
    const pdfFiles = droppedFiles.filter(
      (file) => file.type === "application/pdf"
    );
    setFiles((prev) => [...prev, ...pdfFiles]);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-4xl mx-4 glass-card border-border bg-gray-900/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center pb-4 sm:pb-6">
          <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center mb-3 sm:mb-4 neon-glow">
            <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <DialogTitle className="text-xl sm:text-3xl font-bold text-white mb-2">
            Upload PDF Files
          </DialogTitle>
          <DialogDescription className="text-gray-300 text-sm sm:text-lg px-2">
            Select PDF files to upload to your vault. You can drag and drop
            files or click to select.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
          {/* Folder Selection */}
          <div className="space-y-2 sm:space-y-3">
            <label className="block text-sm font-medium text-foreground flex items-center">
              <Folder className="h-4 w-4 mr-2" />
              Choose Destination Folder
            </label>
            <div className="relative">
              <select
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="w-full p-3 text-sm sm:text-base bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-white appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                  paddingRight: "2.5rem",
                }}
              >
                <option value="" className="bg-gray-800 text-white">
                  📁 Default (Root Folder)
                </option>
                {folders.map((folder) => (
                  <option
                    key={folder.id}
                    value={folder.id}
                    className="bg-gray-800 text-white"
                  >
                    📁 {folder.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-400 px-1">
              💡 Files will be organized in the selected folder. Choose
              "Default" to keep them in the main area.
            </p>
          </div>

          {/* File Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-gray-600 rounded-2xl p-8 sm:p-16 text-center hover:border-cyan-500/50 transition-all duration-300 bg-gray-800/20 hover:bg-gray-800/30 group relative overflow-hidden"
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            <div className="relative z-10">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:from-cyan-500/30 group-hover:to-purple-500/30 transition-all duration-300 group-hover:scale-110">
                <Upload className="h-8 w-8 sm:h-10 sm:w-10 text-cyan-400" />
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-white mb-2 sm:mb-3 px-2">
                Drop PDF files here or click to select
              </h3>
              <p className="text-gray-300 mb-6 sm:mb-8 text-sm sm:text-lg px-2">
                Only PDF files are supported • Max 10MB per file
              </p>
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-semibold px-6 py-3 sm:px-8 sm:py-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] neon-glow text-base sm:text-lg"
              >
                <Upload className="h-5 w-5 sm:h-6 sm:w-6 mr-2 sm:mr-3" />
                Choose PDF Files
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Selected Files */}
          {files.length > 0 && (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-semibold text-white flex items-center">
                  <FileText className="h-5 w-5 sm:h-6 sm:w-6 mr-2 sm:mr-3 text-cyan-400" />
                  Selected Files ({files.length})
                </h3>
                <div className="text-xs sm:text-sm text-gray-400">
                  {files.reduce((acc, file) => acc + file.size, 0) /
                    1024 /
                    1024 <
                  1
                    ? `${(
                        files.reduce((acc, file) => acc + file.size, 0) / 1024
                      ).toFixed(1)} KB`
                    : `${(
                        files.reduce((acc, file) => acc + file.size, 0) /
                        1024 /
                        1024
                      ).toFixed(2)} MB`}{" "}
                  total
                </div>
              </div>
              <div className="space-y-2 sm:space-y-3 max-h-60 sm:max-h-80 overflow-y-auto custom-scrollbar">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="bg-gray-800/50 border border-gray-700 rounded-xl p-3 sm:p-4 hover:bg-gray-800/70 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-semibold text-white truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
                        {uploadProgress[index] !== undefined && (
                          <div className="flex items-center space-x-2 sm:space-x-3">
                            <div className="w-16 sm:w-24 bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress[index]}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-300 font-medium">
                              {uploadProgress[index]}%
                            </span>
                          </div>
                        )}
                        {uploadProgress[index] === 100 && (
                          <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFile(index)}
                          disabled={uploading}
                          className="h-7 w-7 sm:h-8 sm:w-8 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <X className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Button */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 sm:pt-6 border-t border-gray-700 gap-3 sm:gap-0">
            <div className="text-xs sm:text-sm text-gray-400 order-2 sm:order-1">
              {files.length > 0 && (
                <span>
                  Ready to upload {files.length} file
                  {files.length !== 1 ? "s" : ""} to{" "}
                  <span className="text-cyan-400 font-medium">
                    {selectedFolder
                      ? folders.find((f) => f.id === selectedFolder)?.name ||
                        "Unknown Folder"
                      : "Default Folder"}
                  </span>
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 order-1 sm:order-2">
              <Button
                variant="ghost"
                onClick={onClose}
                disabled={uploading}
                className="text-gray-400 hover:text-white hover:bg-gray-700/50 px-4 py-2 sm:px-6 sm:py-3 rounded-xl transition-all duration-200 text-sm sm:text-base"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                disabled={files.length === 0 || uploading}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-semibold px-6 py-2 sm:px-8 sm:py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] neon-glow disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed text-sm sm:text-base"
              >
                {uploading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 sm:mr-3"></div>
                    Uploading...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Upload className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    Upload {files.length} file{files.length !== 1 ? "s" : ""}
                  </div>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
