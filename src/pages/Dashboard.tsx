import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/toast";
import { FileCard } from "@/components/FileCard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { UploadDialog } from "@/components/UploadDialog";

import {
  Plus,
  Folder,
  FileText,
  LogOut,
  Search,
  Upload,
  Home,
  Trash2,
  Share2,
  Menu,
  X,
  HardDrive,
  BarChart3,
} from "lucide-react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { deleteFromCloudinary } from "@/lib/cloudinary";

interface File {
  id: string;
  name: string;
  size: number;
  uploadedAt: any;
  folderId: string;
  cloudinaryUrl: string;
  publicId: string;
  userId: string;
}

interface Folder {
  id: string;
  name: string;
  userId: string;
  createdAt: any;
}

interface SidebarContentProps {
  folders: Folder[];
  selectedFolder: string | null;
  setSelectedFolder: (folderId: string | null) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  storageUsed: number;
  totalFiles: number;
  onCreateFolder: () => void;
  onClose?: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({
  folders,
  selectedFolder,
  setSelectedFolder,
  activeTab,
  setActiveTab,
  storageUsed,
  totalFiles,
  onCreateFolder,
  onClose,
}) => {
  const navigationItems = [
    { id: "files", name: "All Files", icon: Home, count: totalFiles },
    { id: "recent", name: "Recent", icon: BarChart3, count: 0 },
    { id: "shared", name: "Shared", icon: Share2, count: 0 },
    { id: "trash", name: "Trash", icon: Trash2, count: 0 },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mr-3">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold gradient-text">PDF Vault</h1>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg hover:bg-glass transition-colors"
          >
            <X className="h-5 w-5 text-foreground" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              if (item.id === "files") setSelectedFolder(null);
              onClose?.();
            }}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
              activeTab === item.id
                ? "bg-primary/20 text-primary border border-primary/30"
                : "text-foreground-secondary hover:text-foreground hover:bg-glass"
            }`}
          >
            <div className="flex items-center">
              <item.icon className="h-5 w-5 mr-3" />
              <span className="font-medium">{item.name}</span>
            </div>
            {item.count > 0 && (
              <span className="text-xs bg-background-secondary px-2 py-1 rounded-full">
                {item.count}
              </span>
            )}
          </button>
        ))}

        {/* Folders Section */}
        <div className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider">
              Folders
            </h3>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0"
              onClick={onCreateFolder}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-1">
            {folders.length === 0 && (
              <p className="text-xs text-foreground-muted text-center py-2">
                No folders yet
              </p>
            )}
            {folders.length > 0 && (
              <p className="text-xs text-green-400 text-center py-1">
                {folders.length} folder{folders.length !== 1 ? "s" : ""} found
              </p>
            )}
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => {
                  setSelectedFolder(folder.id);
                  setActiveTab("files");
                  onClose?.();
                }}
                className={`w-full flex items-center p-2 rounded-lg text-sm transition-all duration-200 border ${
                  selectedFolder === folder.id
                    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                    : "text-gray-300 hover:text-white hover:bg-gray-700/50 border-gray-600/50"
                }`}
              >
                <Folder className="h-4 w-4 mr-3" />
                <span className="truncate">{folder.name}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Storage Usage */}
      <div className="p-4 border-t border-border">
        <div className="glass-card p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <HardDrive className="h-4 w-4 text-primary mr-2" />
              <span className="text-sm font-medium text-foreground">
                Storage
              </span>
            </div>
            <span className="text-xs text-foreground-muted">
              {storageUsed.toFixed(1)}% used
            </span>
          </div>
          <div className="w-full bg-background-secondary rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(storageUsed, 100)}%` }}
            />
          </div>
          <p className="text-xs text-foreground-muted">
            {totalFiles} files • 5 GB limit
          </p>
        </div>
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const { addToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("files");
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  useEffect(() => {
    if (!currentUser) return;

    // Listen to files (without orderBy for now to avoid index requirement)
    const filesQuery = query(
      collection(db, "files"),
      where("userId", "==", currentUser.uid)
    );

    const unsubscribeFiles = onSnapshot(
      filesQuery,
      (snapshot) => {
        const filesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as File[];
        // Sort manually since we can't use orderBy without index
        filesData.sort((a, b) => {
          const dateA = a.uploadedAt?.toDate?.() || new Date(a.uploadedAt);
          const dateB = b.uploadedAt?.toDate?.() || new Date(b.uploadedAt);
          return dateB.getTime() - dateA.getTime();
        });
        setFiles(filesData);
      },
      (error) => {
        console.error("Error fetching files:", error);
        addToast({
          title: "Error",
          description:
            "Failed to load files. Please check your Firestore connection.",
          type: "error",
        });
      }
    );

    // Listen to folders (without orderBy for now to avoid index requirement)
    const foldersQuery = query(
      collection(db, "folders"),
      where("userId", "==", currentUser.uid)
    );

    const unsubscribeFolders = onSnapshot(
      foldersQuery,
      (snapshot) => {
        const foldersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Folder[];
        // Sort manually since we can't use orderBy without index
        foldersData.sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
          const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
          return dateB.getTime() - dateA.getTime();
        });
        setFolders(foldersData);
      },
      (error) => {
        console.error("Error fetching folders:", error);
        addToast({
          title: "Error",
          description:
            "Failed to load folders. Please check your Firestore connection.",
          type: "error",
        });
      }
    );

    return () => {
      unsubscribeFiles();
      unsubscribeFolders();
    };
  }, [currentUser, addToast]);

  const filteredFiles =
    activeTab === "files"
      ? files // Show all files when "All Files" tab is selected
      : selectedFolder
      ? files.filter((file) => file.folderId === selectedFolder)
      : files.filter(
          (file) => file.folderId === null || file.folderId === undefined
        );

  const searchFilteredFiles = searchQuery
    ? filteredFiles.filter((file) =>
        file.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : filteredFiles;

  // Calculate storage usage (mock data for now)
  const totalSize = files.reduce((acc, file) => acc + file.size, 0);
  const storageUsed = (totalSize / (5 * 1024 * 1024 * 1024)) * 100; // 5GB limit

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const handleCreateFolder = async () => {
    if (!currentUser || !newFolderName.trim()) return;

    try {
      await addDoc(collection(db, "folders"), {
        name: newFolderName.trim(),
        userId: currentUser.uid,
        createdAt: new Date(),
      });
      addToast({
        title: "Folder Created",
        description: `"${newFolderName.trim()}" folder has been created successfully.`,
        type: "success",
      });
      setNewFolderName("");
      setIsCreateFolderOpen(false);
    } catch (error) {
      console.error("Failed to create folder:", error);
      addToast({
        title: "Error",
        description: "Failed to create folder. Please try again.",
        type: "error",
      });
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!currentUser) return;

    try {
      // Find the file to get its publicId
      const fileToDelete = files.find((f) => f.id === fileId);
      if (!fileToDelete) return;

      // Delete from Cloudinary
      await deleteFromCloudinary(fileToDelete.publicId);

      // Delete from Firestore
      await deleteDoc(doc(db, "files", fileId));

      addToast({
        title: "File Deleted",
        description: `${fileToDelete.name} has been deleted successfully.`,
        type: "success",
      });
    } catch (error) {
      console.error("Failed to delete file:", error);
      addToast({
        title: "Error",
        description: "Failed to delete file. Please try again.",
        type: "error",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-lime-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex h-screen">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 w-64 bg-gray-800/95 backdrop-blur-xl border-r border-white/10">
              <SidebarContent
                folders={folders}
                selectedFolder={selectedFolder}
                setSelectedFolder={setSelectedFolder}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                storageUsed={storageUsed}
                totalFiles={files.length}
                onCreateFolder={() => setIsCreateFolderOpen(true)}
                onClose={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
          <div className="flex flex-col flex-grow bg-background-secondary/50 backdrop-blur-xl border-r border-border">
            <SidebarContent
              folders={folders}
              selectedFolder={selectedFolder}
              setSelectedFolder={setSelectedFolder}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              storageUsed={storageUsed}
              totalFiles={files.length}
              onCreateFolder={() => setIsCreateFolderOpen(true)}
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:pl-64 flex flex-col flex-1">
          {/* Top Navigation */}
          <header className="bg-background-secondary/30 backdrop-blur-xl border-b border-border">
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <button
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden p-2 rounded-lg hover:bg-glass transition-colors"
                  >
                    <Menu className="h-6 w-6 text-foreground" />
                  </button>
                  <div className="flex items-center ml-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mr-3">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-xl font-bold gradient-text">
                      PDF Vault
                    </h1>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {/* Search */}
                  <div className="relative hidden sm:block">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-foreground-muted" />
                    <input
                      type="text"
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-background-secondary/50 border border-border rounded-lg focus:border-primary focus:ring-1 focus:ring-primary/20 text-foreground placeholder-foreground-muted"
                    />
                  </div>

                  {/* User menu */}
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-foreground-secondary hidden sm:block">
                      {userProfile?.username || currentUser?.email}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      className="text-foreground-muted hover:text-foreground hover:bg-glass"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto">
              {/* Page Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-foreground mb-2">
                    {selectedFolder
                      ? folders.find((f) => f.id === selectedFolder)?.name
                      : "All Files"}
                  </h2>
                  <p className="text-foreground-secondary">
                    {searchFilteredFiles.length} file
                    {searchFilteredFiles.length !== 1 ? "s" : ""}
                    {searchQuery && ` matching "${searchQuery}"`}
                  </p>
                </div>
                <Button
                  onClick={() => setIsUploadOpen(true)}
                  className="bg-gradient-to-r from-primary to-secondary hover:from-primary-hover hover:to-secondary-hover text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200 transform hover:scale-[1.02] neon-glow"
                >
                  <Upload className="h-5 w-5 mr-2" />
                  Upload PDF
                </Button>
              </div>

              {/* Files Grid */}
              {searchFilteredFiles.length === 0 ? (
                <Card className="glass-card">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center mb-6">
                      <FileText className="h-10 w-10 text-primary" />
                    </div>
                    <CardTitle className="text-xl text-foreground mb-2">
                      {searchQuery ? "No files found" : "No files yet"}
                    </CardTitle>
                    <CardDescription className="text-center text-foreground-secondary mb-6">
                      {searchQuery
                        ? `No files match "${searchQuery}"`
                        : "Upload your first PDF to get started"}
                    </CardDescription>
                    {!searchQuery && (
                      <Button
                        onClick={() => setIsUploadOpen(true)}
                        className="bg-gradient-to-r from-primary to-secondary hover:from-primary-hover hover:to-secondary-hover text-white"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Your First PDF
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                  {searchFilteredFiles.map((file) => (
                    <FileCard
                      key={file.id}
                      file={file}
                      onDelete={handleDeleteFile}
                    />
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Floating Upload Button (Mobile) */}
      <button
        onClick={() => setIsUploadOpen(true)}
        className="fixed bottom-6 right-6 lg:hidden w-14 h-14 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center shadow-lg neon-glow z-40"
      >
        <Plus className="h-6 w-6 text-white" />
      </button>

      <UploadDialog
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        folders={folders}
      />

      {/* Create Folder Dialog */}
      {isCreateFolderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsCreateFolderOpen(false)}
          />
          <div className="relative bg-gray-800 rounded-lg p-6 w-96 mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">
              Create New Folder
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Folder Name
                </label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="Enter folder name"
                  autoFocus
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setIsCreateFolderOpen(false)}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateFolder}
                  disabled={!newFolderName.trim()}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  Create Folder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
