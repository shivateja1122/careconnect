/**
 * Format Mongoose documents into API response shapes expected by the frontend.
 */

function serializeUser(userDoc) {
  const obj = userDoc.toObject ? userDoc.toObject() : userDoc;
  const id = String(obj._id);
  return {
    id,
    userId: id,
    name: obj.name,
    email: obj.email,
    role: obj.role,
    mobileNumber: obj.mobileNumber || '',
    location: obj.location || '',
    createdAt: obj.createdAt,
  };
}

function serializeRequest(reqDoc) {
  const obj = reqDoc.toObject ? reqDoc.toObject() : reqDoc;
  const id = String(obj._id);
  const org = obj.orgId && typeof obj.orgId === 'object' && obj.orgId._id ? obj.orgId : null;
  const orgId = org ? String(org._id) : String(obj.orgId);

  return {
    id,
    requestId: id,
    orgId,
    orgName: org?.name || '',
    orgLocation: org?.location || '',
    organization: org
      ? { id: orgId, name: org.name, location: org.location || '' }
      : undefined,
    category: obj.category,
    title: obj.title,
    description: obj.description,
    quantity: obj.quantity,
    urgencyLevel: obj.urgencyLevel,
    location: obj.location || org?.location || '',
    imageURL: obj.imageURL || '',
    status: obj.status || 'open',
    createdAt: obj.createdAt,
  };
}

function serializeDonation(donDoc) {
  const obj = donDoc.toObject ? donDoc.toObject() : donDoc;
  const id = String(obj._id);
  const req = obj.requestId && typeof obj.requestId === 'object' && obj.requestId._id ? obj.requestId : null;
  const donor = obj.donorId && typeof obj.donorId === 'object' && obj.donorId._id ? obj.donorId : null;

  const requestId = req ? String(req._id) : String(obj.requestId);
  const donorId = donor ? String(donor._id) : String(obj.donorId);

  return {
    id,
    donationId: id,
    requestId,
    donorId,
    orgId: req?.orgId ? String(req.orgId) : undefined,
    requestTitle: req?.title || '',
    category: req?.category || '',
    request: req
      ? {
          id: requestId,
          requestId,
          title: req.title,
          description: req.description,
          category: req.category,
          orgId: req.orgId ? String(req.orgId) : undefined,
        }
      : undefined,
    donorName: donor?.name || '',
    donorEmail: donor?.email || '',
    donationType: obj.donationType,
    amount: obj.amount,
    quantity: obj.quantity,
    message: obj.message || '',
    status: obj.status || 'pending',
    createdAt: obj.createdAt,
  };
}

function serializeEvent(eventDoc) {
  const obj = eventDoc.toObject ? eventDoc.toObject() : eventDoc;
  const id = String(obj._id);
  const creator = obj.creatorId && typeof obj.creatorId === 'object' && obj.creatorId._id ? obj.creatorId : null;
  const creatorId = creator ? String(creator._id) : String(obj.creatorId);

  const participants = Array.isArray(obj.participants)
    ? obj.participants.map((p) => {
        if (p && typeof p === 'object' && p._id) {
          return {
            id: String(p._id),
            userId: String(p._id),
            name: p.name,
            role: p.role,
          };
        }
        return { id: String(p), userId: String(p) };
      })
    : [];

  return {
    id,
    eventId: id,
    creatorId,
    creatorName: creator?.name || '',
    creatorLocation: creator?.location || '',
    creator: creator
      ? { id: creatorId, name: creator.name, location: creator.location || '' }
      : undefined,
    title: obj.title,
    description: obj.description,
    date: obj.date,
    location: obj.location || creator?.location || '',
    imageURL: obj.imageURL || '',
    participants,
    createdAt: obj.createdAt,
  };
}

module.exports = {
  serializeUser,
  serializeRequest,
  serializeDonation,
  serializeEvent,
};
