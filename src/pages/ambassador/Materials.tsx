/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import { Download, Share2, Image, Video, FileText, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getMaterials } from "@/services/database";
import type { Material } from "@/types";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const Materials: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [filteredMaterials, setFilteredMaterials] = useState<Material[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);

  /* -------------------------------- */
  /* LOAD MATERIALS */
  /* -------------------------------- */

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        setLoading(true);

        const mats = await getMaterials();

        setMaterials(mats || []);
        setFilteredMaterials(mats || []);
      } catch (error) {
        toast.error("Failed to load materials");
      } finally {
        setLoading(false);
      }
    };

    loadMaterials();
  }, []);

  /* -------------------------------- */
  /* FILTER MATERIALS */
  /* -------------------------------- */

  useEffect(() => {
    let filtered = [...materials];

    if (searchQuery) {
      filtered = filtered.filter(
        (m) =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeTab !== "all") {
      filtered = filtered.filter((m) => m.type === activeTab);
    }

    setFilteredMaterials(filtered);
  }, [searchQuery, activeTab, materials]);

  /* -------------------------------- */
  /* DOWNLOAD */
  /* -------------------------------- */

  const handleDownload = (material: Material) => {
    window.open(material.url, "_blank");

    toast.success(`Downloading ${material.title}`);
  };

  /* -------------------------------- */
  /* SHARE */
  /* -------------------------------- */

  const handleShare = async (material: Material) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: material.title,
          text:
            material.description ||
            "Check out this marketing material from LukuBest!",
          url: material.url,
        });
      } else {
        await navigator.clipboard.writeText(material.url);

        toast.success("Link copied to clipboard");
      }
    } catch {
      toast.error("Share cancelled");
    }
  };

  /* -------------------------------- */
  /* ICON BY TYPE */
  /* -------------------------------- */

  const getIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-5 w-5" />;
      case "priceList":
        return <FileText className="h-5 w-5" />;
      default:
        return <Image className="h-5 w-5" />;
    }
  };

  /* -------------------------------- */

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "poster":
        return "Poster";
      case "video":
        return "Video";
      case "priceList":
        return "Price List";
      case "image":
        return "Image";
      default:
        return type;
    }
  };

  /* -------------------------------- */

  if (loading) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Loading materials...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold">Marketing Materials</h1>
        <p className="text-gray-600">
          Download and share promotional content
        </p>
      </div>

      {/* SEARCH */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

        <Input
          placeholder="Search materials..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* TABS */}

      <Tabs value={activeTab} onValueChange={setActiveTab}>

        <TabsList className="grid grid-cols-5 w-full">

          <TabsTrigger value="all">All</TabsTrigger>

          <TabsTrigger value="poster">Posters</TabsTrigger>

          <TabsTrigger value="video">Videos</TabsTrigger>

          <TabsTrigger value="image">Images</TabsTrigger>

          <TabsTrigger value="priceList">Price Lists</TabsTrigger>

        </TabsList>

        <TabsContent value={activeTab} className="mt-6">

          {filteredMaterials.length === 0 ? (
            <div className="text-center py-16">

              <Image className="h-16 w-16 text-gray-300 mx-auto mb-4" />

              <h3 className="text-lg font-medium mb-2">
                No materials found
              </h3>

              <p className="text-gray-500">
                {searchQuery
                  ? "Try another search"
                  : "Marketing materials will appear here"}
              </p>

            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

              {filteredMaterials.map((material) => (

                <Card
                  key={material.id}
                  className="overflow-hidden hover:shadow-lg transition"
                >

                  {/* PREVIEW */}

                  <div
                    className="aspect-video bg-gray-100 cursor-pointer overflow-hidden"
                    onClick={() => setSelectedMaterial(material)}
                  >

                    <img
                      src={material.url}
                      alt={material.title}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />

                  </div>

                  <CardContent className="p-4">

                    {/* TYPE */}

                    <div className="flex items-center gap-2 mb-2">

                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                        {getIcon(material.type)}
                      </div>

                      <span className="text-xs font-semibold text-orange-600 uppercase">
                        {getTypeLabel(material.type)}
                      </span>

                    </div>

                    {/* TITLE */}

                    <h3 className="font-semibold mb-1 line-clamp-1">
                      {material.title}
                    </h3>

                    {material.description && (
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                        {material.description}
                      </p>
                    )}

                    {/* ACTIONS */}

                    <div className="flex gap-2">

                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDownload(material)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleShare(material)}
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>

                    </div>

                  </CardContent>

                </Card>

              ))}

            </div>
          )}

        </TabsContent>
      </Tabs>

      {/* PREVIEW MODAL */}

      <Dialog
        open={!!selectedMaterial}
        onOpenChange={() => setSelectedMaterial(null)}
      >

        <DialogContent className="max-w-3xl">

          <DialogHeader>

            <DialogTitle>{selectedMaterial?.title}</DialogTitle>

            <DialogDescription>
              {selectedMaterial?.description}
            </DialogDescription>

          </DialogHeader>

          {selectedMaterial && (

            <div className="space-y-4">

              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">

                <img
                  src={selectedMaterial.url}
                  alt={selectedMaterial.title}
                  className="w-full h-full object-contain"
                />

              </div>

              <div className="flex gap-3">

                <Button
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-600"
                  onClick={() => handleDownload(selectedMaterial)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>

                <Button
                  variant="outline"
                  onClick={() => handleShare(selectedMaterial)}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>

              </div>

            </div>

          )}

        </DialogContent>

      </Dialog>

    </div>
  );
};

export default Materials;