require('@strapi/strapi')().start().then(async app => {
    try {
        const publicRole = await app.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
        if (publicRole) {
             const permissions = await app.db.query('plugin::users-permissions.permission').findMany({
                 where: { role: publicRole.id, action: { $in: ['api::payment-method.payment-method.find', 'api::payment-method.payment-method.findOne'] } }
             });
             
             for (const action of ['api::payment-method.payment-method.find', 'api::payment-method.payment-method.findOne']) {
                  const exists = permissions.find(p => p.action === action);
                  if (exists) {
                       await app.db.query('plugin::users-permissions.permission').update({
                           where: { id: exists.id },
                           data: { enabled: true }
                       });
                  } else {
                       await app.db.query('plugin::users-permissions.permission').create({
                           data: { action, role: publicRole.id, enabled: true }
                       });
                  }
             }
             console.log("Permissions granted successfully for Public role!");
        }
    } catch(err) {
        console.error(err);
    }
    process.exit(0);
});
