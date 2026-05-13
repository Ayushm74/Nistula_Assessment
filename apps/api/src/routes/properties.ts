import { Router } from "express";
import { prisma, withDb } from "../db.js";
import { properties } from "../mockData.js";

export const propertiesRouter = Router();
type ResortProperty = (typeof properties)[number];

propertiesRouter.get("/", async (req, res) => {
  const search = String(req.query.search || "").toLowerCase();
  const location = String(req.query.location || "");
  const sort = String(req.query.sort || "featured");
  const data = (await withDb(() => prisma.property.findMany(), properties)) as ResortProperty[];

  let result = data.filter((property) => {
    const matchesSearch =
      !search ||
      property.name.toLowerCase().includes(search) ||
      property.location.toLowerCase().includes(search) ||
      property.amenities.some((amenity) => amenity.toLowerCase().includes(search));
    const matchesLocation = !location || property.location.includes(location);
    return matchesSearch && matchesLocation;
  });

  if (sort === "price-asc") result = result.sort((a, b) => a.pricePerNight - b.pricePerNight);
  if (sort === "price-desc") result = result.sort((a, b) => b.pricePerNight - a.pricePerNight);
  if (sort === "rating") result = result.sort((a, b) => b.rating - a.rating);

  res.json(result);
});

propertiesRouter.get("/:id", async (req, res) => {
  const data = await withDb(
    () => prisma.property.findFirstOrThrow({ where: { OR: [{ id: req.params.id }, { slug: req.params.id }] } }),
    properties.find((property) => property.id === req.params.id || property.slug === req.params.id) || null
  );
  if (!data) return res.status(404).json({ error: "Property not found" });
  res.json(data);
});
