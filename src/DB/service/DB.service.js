export const create = async ({model, data , options = {}} = {}) => {
return await model.create([data], options);
}
export const find = async ({model, filter , options = {}} = {}) => {
const data = model.find(filter);
if (options?.sort) 
  data.sort(options.sort);
if (options?.limit) 
  data.limit(options.limit);
if (options?.skip) 
  data.skip(options.skip);
if (options?.select) 
  data.select(options.select);
if (options?.populate)
  data.populate(options.populate);

return  data.exec();

}
export const findOne = async ({model, filter , options = {}} = {}) => {
return await model.findOne(filter, options);
}
export const findById = async ({model, id , options = {}} = {}) => {
return await model.findById(id, options);
}
// export const findOneAndUpdate = async ({model, filter, update, options = {}} = {}) => {
// return await model.findOneAndUpdate(  model,filter, update, {new: true,runValidators: true, ...options});
// }
export const findOneAndUpdate = async ({ model, filter, update, options = {} }) => {
  const result = await model.findOneAndUpdate(filter, update, { new: true, ...options });
  return result;
};
export const findByIdAndUpdate = async ({model, id, update, options = {}} = {}) => {
return await model.findByIdAndUpdate(  id, update, {new: true,runValidators: true, ...options});
}
export const deleteMany = async ({model, filter , options = {}} = {}) => {
return await model.deleteMany(filter, options);
}

export const updateOne = async ({ model, filter, update, options = {} } = {}) => {
  return await model.updateOne(filter, update, options);
};
export const updateMany = async ({ model, filter, update, options = {} } = {}) => {
  return await model.updateMany(filter, update, options);
};