import type { HydratedDocument, Model, ProjectionType, QueryFilter, QueryOptions, UpdateQuery } from "mongoose";

// في Mongoose 9 الاسم QueryFilter، ولو IDE قالك مش موجود، استخدمي FilterQuery

export const create = async <T>({
  model,
  data,
  options = {},
}: {
  model: Model<T>;
  data: Partial<T>;
  options?: Record<string, unknown>;
}) => {
  return await model.create([data as any], options);
};

interface FindOptions {
  sort?: Record<string, 1 | -1>;
  limit?: number;
  skip?: number;
  select?: string;
  populate?: string;
}

export const find = async <T>({
  model,
  filter = {},
  options = {},
}: {
  model: Model<T>;
  filter?: QueryFilter<T>;
  options?: FindOptions;
}) => {
  const query = model.find(filter);
  if (options.sort) query.sort(options.sort);
  if (options.skip) query.skip(options.skip);
  if (options.limit) query.limit(options.limit);
  if (options.select) query.select(options.select);
  if (options.populate) query.populate(options.populate);
  return await query.exec();
};

export const findOne = async <T>({
  model,
  filter,
  projection,
  options = {},
}: {
  model: Model<T>;
  filter: QueryFilter<T>;
  projection?: ProjectionType<T>;
  options?: QueryOptions<T>;
}) => {
  return await model.findOne(filter, projection, options);
};

export const findById = async <T>({
  model,
  id,
  projection,
  options = {},
}: {
  model: Model<T>;
  id: string | object;
  projection?: ProjectionType<T>;
  options?: QueryOptions<T>;
}) => {
  return await model.findById(id, projection, options);
};

export const findOneAndUpdate = async <T>({
  model,
  filter,
  update,
  options = {},
}: {
  model: Model<T>;
  filter: QueryFilter<T>;
  update: UpdateQuery<T>;
  options?: QueryOptions<T>;
}) => {
  return await model.findOneAndUpdate(filter, update, { new: true, ...options });
};

export const findByIdAndUpdate = async <T>({
  model,
  id,
  update,
  options = {},
}: {
  model: Model<T>;
  id: string | object;
  update: UpdateQuery<T>;
  options?: QueryOptions<T>;
}) => {
  return await model.findByIdAndUpdate(id, update, { new: true, runValidators: true, ...options });
};

export const updateOne = async <T>({
  model,
  filter,
  update,
}: {
  model: Model<T>;
  filter: QueryFilter<T>;
  update: UpdateQuery<T>;
}) => {
  return await model.updateOne(filter, update);
};

export const updateMany = async <T>({
  model,
  filter,
  update,
}: {
  model: Model<T>;
  filter: QueryFilter<T>;
  update: UpdateQuery<T>;
}) => {
  return await model.updateMany(filter, update);
};

export const deleteMany = async <T>({
  model,
  filter,
}: {
  model: Model<T>;
  filter: QueryFilter<T>;
}) => {
  return await model.deleteMany(filter);
};

export type { HydratedDocument };