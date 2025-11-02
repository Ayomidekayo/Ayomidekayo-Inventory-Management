import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  item:{type: mongoose.Schema.Types.ObjectId, ref:'Item'},
  qtyReleased:{type:Number, required:true},
  releasedTo:{type:String, required:true},
  releasedBy:{type: mongoose.Schema.Types.ObjectId, ref:'User'},
  dateReleased:{type:Date, default:Date.now}
}, {timestamps:true});
export default mongoose.model('ReleaseLog', schema);
