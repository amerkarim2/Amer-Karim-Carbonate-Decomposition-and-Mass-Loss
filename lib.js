(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Carbonate = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var M_CO2 = 44;

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  // the mass lost when a carbonate is heated, and everything that follows from it
  function fromHeating(massBefore, massAfter, mrCarbonate, mrOxide) {
    positive(massBefore, 'الكتلة قبل التسخين');
    num(massAfter, 'الكتلة بعد التسخين');
    positive(mrCarbonate, 'الكتلة المولية للكربونات');
    positive(mrOxide, 'الكتلة المولية للأكسيد');
    if (massAfter < 0) throw new Error('الكتلة بعد التسخين لازم تكون موجبة أو صفر');
    if (massAfter > massBefore) throw new Error('الكتلة زادت بعد التسخين، وده مش ممكن في تحلل كربونات');
    if (massAfter === massBefore) throw new Error('مفيش فقد في الكتلة، فمفيش تحلل حصل');
    var loss = massBefore - massAfter;
    var molesGas = loss / M_CO2;
    var massCarbonate = molesGas * mrCarbonate;
    var massOxide = molesGas * mrOxide;
    if (massCarbonate > massBefore * (1 + 1e-9)) {
      throw new Error('الفقد أكبر من اللي الكربونات دي تقدر تديه، راجع الكتل أو الكتلة المولية');
    }
    return {
      loss: loss,
      molesGas: molesGas,
      massCarbonate: massCarbonate,
      massOxide: massOxide,
      purity: massCarbonate / massBefore * 100,
      residueCheck: Math.abs((massCarbonate - loss) - massOxide)
    };
  }

  // what a known mass of pure carbonate should lose
  function expectedLoss(massCarbonate, mrCarbonate, mrOxide) {
    positive(massCarbonate, 'كتلة الكربونات');
    positive(mrCarbonate, 'الكتلة المولية للكربونات');
    positive(mrOxide, 'الكتلة المولية للأكسيد');
    var moles = massCarbonate / mrCarbonate;
    return {
      moles: moles,
      loss: moles * M_CO2,
      massOxide: moles * mrOxide,
      percentageLoss: moles * M_CO2 / massCarbonate * 100
    };
  }

  // the purity of a sample from the mass it lost, and how much of it was carbonate
  function purityFromLoss(massSample, loss, mrCarbonate) {
    positive(massSample, 'كتلة العينة');
    positive(loss, 'الفقد في الكتلة');
    positive(mrCarbonate, 'الكتلة المولية للكربونات');
    var moles = loss / M_CO2;
    var massCarbonate = moles * mrCarbonate;
    if (massCarbonate > massSample * (1 + 1e-9)) {
      throw new Error('الفقد أكبر من اللي العينة دي تقدر تديه، فالنقاوة هتطلع أكبر من 100%');
    }
    return {
      moles: moles,
      massCarbonate: massCarbonate,
      impurity: massSample - massCarbonate,
      purity: massCarbonate / massSample * 100
    };
  }

  return { fromHeating: fromHeating, expectedLoss: expectedLoss, purityFromLoss: purityFromLoss, M_CO2: M_CO2 };
}));
